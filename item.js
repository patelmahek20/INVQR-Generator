const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  category: {
    type: String,
    enum: ['Electronics', 'Furniture', 'Stationery', 'Other'],
    default: 'Other'
  },
  location: String,
  status: {
    type: String,
    enum: ['In Stock', 'In Use', 'Damaged', 'Maintenance'],
    default: 'In Stock'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  qrCode: String
});

module.exports = mongoose.model('Item', itemSchema);
