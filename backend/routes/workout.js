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
    const { exercise_name, duration_mins, calories_burned } = req.body;
    const pool = await poolPromise;
    await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .input('exercise_name', sql.NVarChar, exercise_name)
      .input('duration_mins', sql.Int, duration_mins)
      .input('calories_burned', sql.Int, calories_burned)
      .query('INSERT INTO WorkoutLog (user_id, exercise_name, duration_mins, calories_burned) VALUES (@user_id, @exercise_name, @duration_mins, @calories_burned)');
    res.json({ message: 'Workout logged!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/logs', verifyToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .query('SELECT TOP 10 * FROM WorkoutLog WHERE user_id=@user_id ORDER BY log_date DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;