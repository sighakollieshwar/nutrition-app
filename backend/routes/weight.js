const express = require('express');
const router = express.Router();
const { sql, poolPromise } = require('../db');
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'No token' });
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

router.post('/log', verifyToken, async (req, res) => {
  try {
    const { weight, note } = req.body;
    const pool = await poolPromise;
    await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .input('weight', sql.Decimal(5,2), weight)
      .input('note', sql.NVarChar, note || '')
      .query('INSERT INTO WeightLog (user_id, weight, note) VALUES (@user_id, @weight, @note)');
    res.json({ message: 'Weight logged!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/logs', verifyToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .query('SELECT TOP 10 * FROM WeightLog WHERE user_id=@user_id ORDER BY log_date DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;