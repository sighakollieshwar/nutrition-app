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
    const { food_name, calories, protein, carbs, fat, meal_type } = req.body;
    const pool = await poolPromise;
    await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .input('food_name', sql.NVarChar, food_name)
      .input('calories', sql.Int, calories)
      .input('protein', sql.Decimal(5,2), protein)
      .input('carbs', sql.Decimal(5,2), carbs)
      .input('fat', sql.Decimal(5,2), fat)
      .input('meal_type', sql.NVarChar, meal_type)
      .query('INSERT INTO FoodLog (user_id, food_name, calories, protein, carbs, fat, meal_type) VALUES (@user_id, @food_name, @calories, @protein, @carbs, @fat, @meal_type)');
    res.json({ message: 'Food logged!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/logs', verifyToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .query('SELECT * FROM FoodLog WHERE user_id = @user_id AND log_date = CAST(GETDATE() AS DATE)');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/log/:id', verifyToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM FoodLog WHERE id = @id AND user_id = @user_id');
    res.json({ message: 'Food deleted!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/weekly', verifyToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .query(`SELECT log_date, SUM(calories) as total_calories,
              SUM(protein) as total_protein,
              SUM(carbs) as total_carbs,
              SUM(fat) as total_fat
              FROM FoodLog
              WHERE user_id = @user_id
              AND log_date >= DATEADD(day, -7, CAST(GETDATE() AS DATE))
              GROUP BY log_date
              ORDER BY log_date DESC`);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;