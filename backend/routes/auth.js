const express = require('express');
const router = express.Router();
const pool = require('../db');

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT id, username, email, role, address FROM users WHERE username = $1 AND password = $2',
      [username, password]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    res.json({ message: 'Login successful', user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/register', async (req, res) => {
  const { username, password, email, address } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO users (username, password, email, role, address) VALUES ($1, $2, $3, $4, $5) RETURNING id, username, email, role, address',
      [username, password, email, 'customer', address || '']
    );
    res.status(201).json({ message: 'Registration successful', user: result.rows[0] });
  } catch (err) {
    res.status(400).json({ error: 'Username already exists or invalid data' });
  }
});

module.exports = router;
