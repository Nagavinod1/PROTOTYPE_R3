const mongoose = require('mongoose');

const Hospital = require('../models/Hospital');
const BloodStock = require('../models/BloodStock');
const UserRecord = require('../models/UserRecord');
const { demoHospitals, demoBloodStocks, demoUsers } = require('../data/demoData');

const demoState = {
  hospitals: demoHospitals.map((item) => ({ ...item })),
  bloodStocks: demoBloodStocks.map((item) => ({ ...item })),
  users: demoUsers.map((item) => ({ ...item })),
};

const isMongoReady = () => mongoose.connection.readyState === 1;

function normalizeHospital(payload) {
  const now = new Date().toISOString();

  return {
    name: payload.name,
    city: payload.city,
    address: payload.address,
    bedsAvailable: Number(payload.bedsAvailable),
    bedsOccupied: Number(payload.bedsOccupied),
    icuAvailable: Number(payload.icuAvailable),
    ventilatorAvailable: Number(payload.ventilatorAvailable),
    contact: payload.contact,
    updatedAt: now,
    createdAt: now,
  };
}

function normalizeBloodStock(payload) {
  const now = new Date().toISOString();

  return {
    hospitalName: payload.hospitalName,
    bloodGroup: payload.bloodGroup,
    unitsAvailable: Number(payload.unitsAvailable),
    urgentThreshold: Number(payload.urgentThreshold),
    lastDonatedAt: payload.lastDonatedAt ? new Date(payload.lastDonatedAt) : new Date(),
    updatedAt: now,
    createdAt: now,
  };
}

function normalizeUser(payload) {
  const now = new Date().toISOString();

  return {
    fullName: payload.fullName,
    phone: payload.phone,
    role: payload.role,
    requestedService: payload.requestedService,
    preferredBloodGroup: payload.preferredBloodGroup || '',
    hospitalPreference: payload.hospitalPreference || '',
    status: payload.status || 'New',
    updatedAt: now,
    createdAt: now,
  };
}

async function ensureSeeded() {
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

async function listHospitals() {
  if (isMongoReady()) {
    await ensureSeeded();
    return Hospital.find().sort({ updatedAt: -1 });
  }

  return demoState.hospitals;
}

async function listBloodStocks() {
  if (isMongoReady()) {
    await ensureSeeded();
    return BloodStock.find().sort({ updatedAt: -1 });
  }

  return demoState.bloodStocks;
}

async function listUsers() {
  if (isMongoReady()) {
    await ensureSeeded();
    return UserRecord.find().sort({ createdAt: -1 });
  }

  return demoState.users;
}

async function createHospital(payload) {
  const normalized = normalizeHospital(payload);

  if (isMongoReady()) {
    return Hospital.findOneAndUpdate(
      { name: normalized.name, city: normalized.city },
      { $set: normalized },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const existingIndex = demoState.hospitals.findIndex(
    (item) => item.name === normalized.name && item.city === normalized.city
  );

  if (existingIndex >= 0) {
    demoState.hospitals[existingIndex] = {
      ...demoState.hospitals[existingIndex],
      ...normalized,
    };
    return demoState.hospitals[existingIndex];
  }

  const record = {
    ...normalized,
    _id: `demo-hospital-${demoState.hospitals.length + 1}`,
  };
  demoState.hospitals.unshift(record);
  return record;
}

async function createBloodStock(payload) {
  const normalized = normalizeBloodStock(payload);

  if (isMongoReady()) {
    return BloodStock.findOneAndUpdate(
      { hospitalName: normalized.hospitalName, bloodGroup: normalized.bloodGroup },
      { $set: normalized },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const existingIndex = demoState.bloodStocks.findIndex(
    (item) =>
      item.hospitalName === normalized.hospitalName && item.bloodGroup === normalized.bloodGroup
  );

  if (existingIndex >= 0) {
    demoState.bloodStocks[existingIndex] = {
      ...demoState.bloodStocks[existingIndex],
      ...normalized,
    };
    return demoState.bloodStocks[existingIndex];
  }

  const record = {
    ...normalized,
    _id: `demo-blood-${demoState.bloodStocks.length + 1}`,
  };
  demoState.bloodStocks.unshift(record);
  return record;
}

async function createUser(payload) {
  const normalized = normalizeUser(payload);

  if (isMongoReady()) {
    return UserRecord.create(normalized);
  }

  const record = {
    ...normalized,
    _id: `demo-user-${demoState.users.length + 1}`,
  };
  demoState.users.unshift(record);
  return record;
}

async function getDashboardSnapshot() {
  const [hospitals, bloodStocks, users] = await Promise.all([
    listHospitals(),
    listBloodStocks(),
    listUsers(),
  ]);

  const totals = hospitals.reduce(
    (accumulator, hospital) => {
      accumulator.bedsAvailable += Number(hospital.bedsAvailable || 0);
      accumulator.bedsOccupied += Number(hospital.bedsOccupied || 0);
      accumulator.icuAvailable += Number(hospital.icuAvailable || 0);
      accumulator.ventilators += Number(hospital.ventilatorAvailable || 0);
      return accumulator;
    },
    {
      bedsAvailable: 0,
      bedsOccupied: 0,
      icuAvailable: 0,
      ventilators: 0,
    }
  );

  const bloodUnits = bloodStocks.reduce((sum, item) => sum + Number(item.unitsAvailable || 0), 0);
  const urgentStocks = bloodStocks.filter((item) => Number(item.unitsAvailable || 0) <= Number(item.urgentThreshold || 0)).length;
  const activeRequests = users.filter((item) => item.status !== 'Resolved').length;

  return {
    mode: isMongoReady() ? 'mongodb' : 'demo',
    updatedAt: new Date().toISOString(),
    summary: {
      hospitals: hospitals.length,
      bedsAvailable: totals.bedsAvailable,
      bedsOccupied: totals.bedsOccupied,
      icuAvailable: totals.icuAvailable,
      ventilators: totals.ventilators,
      totalBloodUnits: bloodUnits,
      urgentBloodEntries: urgentStocks,
      activeRequests,
    },
    hospitals,
    bloodStocks,
    users,
  };
}

module.exports = {
  listHospitals,
  listBloodStocks,
  listUsers,
  createHospital,
  createBloodStock,
  createUser,
  getDashboardSnapshot,
};
