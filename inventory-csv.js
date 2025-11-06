const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const csvFilePath = path.join(__dirname, 'inventory.csv');

// Helper: Convert item object to CSV line
function itemToCSV(item) {
  return [
    item.name,
    item.quantity,
    item.category,
    item.status,
    item.location
  ].map(x => '"' + String(x || '').replace(/"/g, '""') + '"').join(',');
}

// Helper: Parse CSV line to item object
function csvToItem(line) {
  const [name, quantity, category, status, location] = line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(s => s.replace(/^"|"$/g, '').replace(/""/g, '"'));
  return { name, quantity, category, status, location };
}

// POST /api/inventory-csv
router.post('/', (req, res) => {
  const item = req.body;
  console.log('Received item:', item);
  const line = itemToCSV(item);
  const header = 'name,quantity,category,status,location\n';
  if (!fs.existsSync(csvFilePath)) {
    fs.writeFileSync(csvFilePath, header);
  }
  fs.appendFile(csvFilePath, line + '\n', err => {
    if (err) {
      console.error('Error writing to CSV:', err);
      return res.status(500).json({ error: 'Failed to save item' });
    }
    res.status(201).json(item);
  });
});

// GET /api/inventory-csv
router.get('/', (req, res) => {
  if (!fs.existsSync(csvFilePath)) return res.json([]);
  const lines = fs.readFileSync(csvFilePath, 'utf8').split('\n').filter(Boolean);
  const items = lines.slice(1).map(csvToItem); // skip header
  res.json(items);
});

module.exports = router;
