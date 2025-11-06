$(document).ready(function() {
    $('#item-form').on('submit', function(e) {
        e.preventDefault();
        
        const itemName = $('#item-name').val();
        const itemQuantity = $('#item-quantity').val();
        
        // Generate QR Code
        $('#qr-code').empty().qrcode({
            text: `Item: ${itemName}, Quantity: ${itemQuantity}`,
            width: 128,
            height: 128
        });

        // Add item to inventory list
        $('#inventory-list').append(`
            <tr>
                <td>${itemName}</td>
                <td>${itemQuantity}</td>
                <td><div class="qr-code"></div></td>
            </tr>
        `);

        // Clear form fields
        $('#item-name').val('');
        $('#item-quantity').val('');
    });
});
