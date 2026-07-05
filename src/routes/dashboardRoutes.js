const express = require('express');

const { getDashboardSnapshot } = require('../store/dataStore');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const snapshot = await getDashboardSnapshot();
    res.json(snapshot);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load dashboard data.', error: error.message });
  }
});

module.exports = router;
