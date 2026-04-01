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
    const { amount_ml } = req.body;
    const pool = await poolPromise;
    await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .input('amount_ml', sql.Int, amount_ml)
      .query('INSERT INTO WaterLog (user_id, amount_ml) VALUES (@user_id, @amount_ml)');
    res.json({ message: 'Water logged!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/today', verifyToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .query(`SELECT SUM(amount_ml) as total_ml FROM WaterLog 
              WHERE user_id=@user_id AND log_date=CAST(GETDATE() AS DATE)`);
    res.json({ total_ml: result.recordset[0].total_ml || 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;