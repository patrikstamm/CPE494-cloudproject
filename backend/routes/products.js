const express = require('express');
const router = express.Router();
const pool = require('../db');

// Search products (Vulnerable to SQL Injection via 'q' parameter)
router.get('/', async (req, res) => {
  const q = req.query.q || '';
  const sql = `SELECT id, name, price, description, image_url FROM products WHERE name ILIKE '%${q}%' ORDER BY id ASC`;
  try {
    const result = await pool.query(sql);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message, query: sql });
  }
});

// Get single product details + reviews
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const prodRes = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (prodRes.rows.length === 0) return res.status(404).json({ error: 'Product not found' });

    const revRes = await pool.query('SELECT * FROM reviews WHERE product_id = $1 ORDER BY created_at DESC', [id]);
    res.json({ product: prodRes.rows[0], reviews: revRes.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Post product review (Vulnerable to Stored XSS - stores raw HTML/JS)
router.post('/:id/reviews', async (req, res) => {
  const { id } = req.params;
  const { username, comment } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO reviews (product_id, username, comment) VALUES ($1, $2, $3) RETURNING *',
      [id, username || 'Anonymous', comment]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
