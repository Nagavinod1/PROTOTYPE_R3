const express = require('express');

const { listUsers, createUser } = require('../store/dataStore');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const users = await listUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load user records.', error: error.message });
  }
});

router.post('/', async (req, res) => {
  const requiredFields = ['fullName', 'phone', 'role', 'requestedService'];

  for (const field of requiredFields) {
    if (!req.body[field]) {
      return res.status(400).json({ message: `${field} is required.` });
    }
  }

  try {
    const user = await createUser(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Failed to save user record.', error: error.message });
  }
});

module.exports = router;
