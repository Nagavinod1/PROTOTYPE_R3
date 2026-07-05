const express = require('express');

const { listBloodStocks, createBloodStock } = require('../store/dataStore');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const bloodStocks = await listBloodStocks();
    res.json(bloodStocks);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load blood stocks.', error: error.message });
  }
});

router.post('/', async (req, res) => {
  const requiredFields = ['hospitalName', 'bloodGroup', 'unitsAvailable', 'urgentThreshold'];

  for (const field of requiredFields) {
    if (!req.body[field] && req.body[field] !== 0) {
      return res.status(400).json({ message: `${field} is required.` });
    }
  }

  try {
    const bloodStock = await createBloodStock(req.body);
    res.status(201).json(bloodStock);
  } catch (error) {
    res.status(500).json({ message: 'Failed to save blood stock.', error: error.message });
  }
});

module.exports = router;
