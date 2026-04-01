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

router.post('/add', verifyToken, async (req, res) => {
  try {
    const { day_name, meal_type, food_name, calories } = req.body;
    const pool = await poolPromise;
    await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .input('day_name', sql.NVarChar, day_name)
      .input('meal_type', sql.NVarChar, meal_type)
      .input('food_name', sql.NVarChar, food_name)
      .input('calories', sql.Int, calories)
      .query('INSERT INTO MealPlan (user_id, day_name, meal_type, food_name, calories) VALUES (@user_id, @day_name, @meal_type, @food_name, @calories)');
    res.json({ message: 'Meal plan added!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/week', verifyToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .query('SELECT * FROM MealPlan WHERE user_id=@user_id ORDER BY day_name, meal_type');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/remove/:id', verifyToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM MealPlan WHERE id=@id AND user_id=@user_id');
    res.json({ message: 'Removed!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;