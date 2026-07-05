const mongoose = require('mongoose');

const Hospital = require('../models/Hospital');
const BloodStock = require('../models/BloodStock');
const UserRecord = require('../models/UserRecord');
const { demoHospitals, demoBloodStocks, demoUsers } = require('../data/demoData');

let databaseConnected = false;

async function seedIfNeeded() {
  const [hospitalCount, bloodCount, userCount] = await Promise.all([
    Hospital.countDocuments(),
    BloodStock.countDocuments(),
    UserRecord.countDocuments(),
  ]);

  if (hospitalCount === 0) {
    await Hospital.insertMany(demoHospitals);
  }

  if (bloodCount === 0) {
    await BloodStock.insertMany(demoBloodStocks);
  }

  if (userCount === 0) {
    await UserRecord.insertMany(demoUsers);
  }
}

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('MONGODB_URI is not set. Starting in demo mode with in-memory data.');
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri);
    databaseConnected = true;
    await seedIfNeeded();
    console.log('Connected to MongoDB');
    return true;
  } catch (error) {
    databaseConnected = false;
    console.warn('MongoDB connection failed. Starting in demo mode.', error.message);
    return false;
  }
}

function isDatabaseConnected() {
  return databaseConnected && mongoose.connection.readyState === 1;
}

module.exports = {
  connectDatabase,
  isDatabaseConnected,
};
