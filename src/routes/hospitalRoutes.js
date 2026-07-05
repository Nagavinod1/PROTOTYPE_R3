const express = require('express');

const { listHospitals, createHospital } = require('../store/dataStore');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const hospitals = await listHospitals();
    res.json(hospitals);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load hospitals.', error: error.message });
  }
});

router.post('/', async (req, res) => {
  const requiredFields = [
    'name',
    'city',
    'address',
    'bedsAvailable',
    'bedsOccupied',
    'icuAvailable',
    'ventilatorAvailable',
    'contact',
  ];

  for (const field of requiredFields) {
    if (!req.body[field] && req.body[field] !== 0) {
      return res.status(400).json({ message: `${field} is required.` });
    }
  }

  try {
    const hospital = await createHospital(req.body);
    res.status(201).json(hospital);
  } catch (error) {
    res.status(500).json({ message: 'Failed to save hospital.', error: error.message });
  }
});

module.exports = router;
