const mongoose = require('mongoose');

const userRecordSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    requestedService: { type: String, required: true, trim: true },
    preferredBloodGroup: { type: String, trim: true },
    hospitalPreference: { type: String, trim: true },
    status: { type: String, default: 'New', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UserRecord', userRecordSchema);
