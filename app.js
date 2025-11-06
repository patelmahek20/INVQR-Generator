require('dotenv').config();
const express = require('express');
//const mongoose = require('mongoose');
const cors = require('cors');
const qr = require('qrcode');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database connection
// mongoose.connect(process.env.MONGODB_URI)
//   .then(() => console.log('Connected to MongoDB'))
//   .catch(err => console.error('Connection error:', err));

// Routes
// const inventoryRouter = require('./inventory');
// app.use('/api/inventory', inventoryRouter);
const inventoryCsvRouter = require('./inventory-csv');
app.use('/api/inventory-csv', inventoryCsvRouter);

// ✅ Serve your main page at "/"
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'front.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});