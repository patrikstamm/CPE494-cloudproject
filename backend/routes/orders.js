const express = require('express');
const router = express.Router();
const pool = require('../db');

// Create order (Vulnerable to Business Logic Flaw: trusts client prices/quantities)
router.post('/', async (req, res) => {
  const { user_id, items, total_price } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO orders (user_id, items, total_price) VALUES ($1, $2, $3) RETURNING *',
      [user_id, JSON.stringify(items), total_price]
    );
    res.status(201).json({ message: 'Order placed successfully', order: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get orders by user_id (Vulnerable to IDOR: no session ownership verification)
router.get('/user/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const result = await pool.query('SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
