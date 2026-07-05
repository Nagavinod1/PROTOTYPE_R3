const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    bedsAvailable: { type: Number, required: true, min: 0 },
    bedsOccupied: { type: Number, required: true, min: 0 },
    icuAvailable: { type: Number, required: true, min: 0 },
    ventilatorAvailable: { type: Number, required: true, min: 0 },
    contact: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hospital', hospitalSchema);
