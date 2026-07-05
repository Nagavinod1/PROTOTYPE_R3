const mongoose = require('mongoose');

const bloodStockSchema = new mongoose.Schema(
  {
    hospitalName: { type: String, required: true, trim: true },
    bloodGroup: { type: String, required: true, trim: true },
    unitsAvailable: { type: Number, required: true, min: 0 },
    urgentThreshold: { type: Number, required: true, min: 0 },
    lastDonatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BloodStock', bloodStockSchema);
