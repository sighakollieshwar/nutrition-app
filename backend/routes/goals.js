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

router.post('/set', verifyToken, async (req, res) => {
  try {
    const { goal_type, target_weight, current_weight, target_date } = req.body;
    const pool = await poolPromise;
    await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .input('goal_type', sql.NVarChar, goal_type)
      .input('target_weight', sql.Decimal(5,2), target_weight)
      .input('current_weight', sql.Decimal(5,2), current_weight)
      .input('target_date', sql.Date, target_date)
      .query('INSERT INTO Goals (user_id, goal_type, target_weight, current_weight, target_date) VALUES (@user_id, @goal_type, @target_weight, @current_weight, @target_date)');
    res.json({ message: 'Goal set!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/my', verifyToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .query('SELECT TOP 5 * FROM Goals WHERE user_id=@user_id ORDER BY created_at DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;