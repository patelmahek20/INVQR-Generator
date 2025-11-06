document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const dashboardView = document.getElementById('dashboard-view');
    const inventoryView = document.getElementById('inventory-view');
    const addItemView = document.getElementById('add-item-view');

    const dashboardLink = document.getElementById('dashboard-link');
    const inventoryLink = document.getElementById('inventory-link');
    const addItemLink = document.getElementById('add-item-link');

    const addItemForm = document.getElementById('add-item-form');
    const qrCodeDisplay = document.getElementById('qr-code-display');
    const printBtn = document.getElementById('print-btn');

    const searchInput = document.getElementById('inventory-search');
    const categoryFilter = document.getElementById('category-filter');
    const statusFilter = document.getElementById('status-filter');

    // Dashboard elements
    const totalItemsEl = document.getElementById('total-items');
    const inStockEl = document.getElementById('in-stock');
    const inUseEl = document.getElementById('in-use');
    const damagedEl = document.getElementById('damaged');
    const recentItemsTableBody = document.querySelector('#recent-items-table tbody');

    // Initialize app state
    let currentItemId = null;
    let inventory = [];

    // Event Listeners
    dashboardLink.addEventListener('click', showDashboard);
    inventoryLink.addEventListener('click', showInventory);
    addItemLink.addEventListener('click', showAddItem);

    addItemForm.addEventListener('submit', handleAddItem);

    printBtn.addEventListener('click', printQRCode);

    searchInput.addEventListener('input', filterInventoryTable);
    categoryFilter.addEventListener('change', filterInventoryTable);
    statusFilter.addEventListener('change', filterInventoryTable);

    // Initial load
    showDashboard();
    fetchInventory();

    // Functions

    function fetchInventory() {
        return fetch('/api/inventory-csv')
            .then(res => res.json())
            .then(items => {
                inventory = items;
                const tableBody = document.querySelector('#inventory-table tbody');
                tableBody.innerHTML = '';
                items.forEach(item => addItemToTable(item));
                filterInventoryTable(); // Apply filters if any
                updateDashboardStats(items);
                updateRecentItems(items);
            })
            .catch(err => {
                showAlert('Failed to load inventory', 'danger');
                console.error(err);
            });
    }

    function updateDashboardStats(items) {
        const total = items.reduce((sum, item) => sum + Number(item.quantity), 0);
        const inStock = items
            .filter(item => item.status === 'In Stock')
            .reduce((sum, item) => sum + Number(item.quantity), 0);
        const inUse = items
            .filter(item => item.status === 'In Use')
            .reduce((sum, item) => sum + Number(item.quantity), 0);
        const damaged = items
            .filter(item => item.status === 'Damaged')
            .reduce((sum, item) => sum + Number(item.quantity), 0);

        totalItemsEl.textContent = total;
        inStockEl.textContent = inStock;
        inUseEl.textContent = inUse;
        damagedEl.textContent = damaged;
    }

    function updateRecentItems(items) {
        // Show last 5 items added (assuming order)
        const recentItems = items.slice(-5).reverse();
        recentItemsTableBody.innerHTML = '';
        recentItems.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.name}</td>
                <td>${item.category}</td>
                <td>${item.quantity}</td>
                <td><span class="badge ${getStatusBadgeClass(item.status)}">${item.status}</span></td>
            `;
            recentItemsTableBody.appendChild(row);
        });
    }

    function showDashboard() {
        dashboardView.classList.remove('d-none');
        inventoryView.classList.add('d-none');
        addItemView.classList.add('d-none');
        updateActiveNav('dashboard-link');
    }

    function showInventory() {
        dashboardView.classList.add('d-none');
        inventoryView.classList.remove('d-none');
        addItemView.classList.add('d-none');
        updateActiveNav('inventory-link');
        fetchInventory();
    }

    function showAddItem() {
        dashboardView.classList.add('d-none');
        inventoryView.classList.add('d-none');
        addItemView.classList.remove('d-none');
        updateActiveNav('add-item-link');
        resetAddForm();
    }

    function updateActiveNav(activeId) {
        [dashboardLink, inventoryLink, addItemLink].forEach(link => {
            link.classList.toggle('active', link.id === activeId);
        });
    }

    async function handleAddItem(event) {
        event.preventDefault();
        const itemData = {
            name: document.getElementById('item-name').value,
            quantity: document.getElementById('item-quantity').value,
            category: document.getElementById('item-category').value,
            status: document.getElementById('item-status').value,
            location: document.getElementById('item-location').value || ''
        };
        try {
            const response = await fetch('/api/inventory-csv', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData)
            });
            if (!response.ok) throw new Error('Failed to save item');
            showAlert('Item added successfully!', 'success');
            resetAddForm();
            fetchInventory();
        } catch (error) {
            console.error('Failed to save item:', error);
            showAlert('Failed to save item', 'danger');
        }
    }

    function generateQRCode(data) {
        return new Promise((resolve, reject) => {
            QRCode.toDataURL(data, { width: 200 }, (error, url) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(url);
                }
            });
        });
    }

    function addItemToTable(item) {
        const tableBody = document.querySelector('#inventory-table tbody');
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>${item.quantity}</td>
            <td><span class="badge ${getStatusBadgeClass(item.status)}">${item.status}</span></td>
            <td>${item.location || '-'}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary view-item" data-index="${inventory.indexOf(item)}">View</button>
            </td>
        `;
        tableBody.appendChild(row);

        const viewBtn = row.querySelector('.view-item');
        viewBtn.addEventListener('click', function() {
            const idx = parseInt(this.getAttribute('data-index'));
            const itemData = inventory[idx];
            const detailsBody = document.getElementById('modal-item-details');
            detailsBody.innerHTML = `
                <tr><th>Name</th><td>${itemData.name}</td></tr>
                <tr><th>Quantity</th><td>${itemData.quantity}</td></tr>
                <tr><th>Category</th><td>${itemData.category}</td></tr>
                <tr><th>Status</th><td>${itemData.status}</td></tr>
                <tr><th>Location</th><td>${itemData.location || '-'}</td></tr>
            `;
            const qrTarget = document.getElementById('modal-qr-code');
            qrTarget.innerHTML = '';
            generateQRCode(JSON.stringify(itemData)).then(url => {
                const img = document.createElement('img');
                img.src = url;
                img.alt = 'QR Code';
                qrTarget.appendChild(img);
            });
            const modal = new bootstrap.Modal(document.getElementById('itemDetailsModal'));
            modal.show();
        });
    }

    function updatePreview(item) {
        qrCodeDisplay.innerHTML = '';
        const img = document.createElement('img');
        img.src = item.qrCode;
        img.alt = `QR Code for ${item.name}`;
        qrCodeDisplay.appendChild(img);

        document.getElementById('preview-name').textContent = item.name;
        document.getElementById('preview-quantity').textContent = item.quantity;
        document.getElementById('preview-category').textContent = item.category;
        document.getElementById('preview-status').textContent = item.status;
        document.getElementById('preview-location').textContent = item.location || '-';

        printBtn.classList.remove('d-none');
    }

    function printQRCode() {
        const img = qrCodeDisplay.querySelector('img');
        if (!img) return;
        const printWindow = window.open('', '', 'width=600,height=600');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Print QR Code</title>
                    <style>
                        body { text-align: center; padding: 20px; }
                    </style>
                </head>
                <body>
                    <h3>${document.getElementById('item-name').value}</h3>
                    <img src="${img.src}" alt="QR Code">
                    <button onclick="window.print()">Print</button>
                    <button onclick="window.close()">Close</button>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    }

    function getStatusBadgeClass(status) {
        const statusClasses = {
            'In Stock': 'bg-success',
            'In Use': 'bg-primary',
            'Damaged': 'bg-danger'
        };
        return statusClasses[status] || 'bg-secondary';
    }

    function showAlert(message, type) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.setAttribute('role', 'alert');
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        document.querySelector('.container').prepend(alertDiv);

        setTimeout(() => {
            const alert = bootstrap.Alert.getOrCreateInstance(alertDiv);
            alert.close();
        }, 5000);
    }

    function resetAddForm() {
        addItemForm.reset();
        qrCodeDisplay.innerHTML = '';
        printBtn.classList.add('d-none');
    }

    function filterInventoryTable() {
        const searchValue = searchInput.value.trim().toLowerCase();
        const categoryValue = categoryFilter.value;
        const statusValue = statusFilter.value;
        const table = document.getElementById('inventory-table');
        const rows = table.querySelectorAll('tbody tr');
        rows.forEach(row => {
            const itemName = row.cells[0].textContent.trim().toLowerCase();
            const category = row.cells[1].textContent.trim();
            const status = row.cells[3].textContent.trim();
            const matchesSearch = itemName.includes(searchValue);
            const matchesCategory = categoryValue === '' || category === categoryValue;
            const matchesStatus = statusValue === '' || status === statusValue;
            row.style.display = (matchesSearch && matchesCategory && matchesStatus) ? '' : 'none';
        });
    }
});
