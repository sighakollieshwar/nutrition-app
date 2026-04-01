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

router.post('/calculate', verifyToken, async (req, res) => {
  try {
    const { weight, height, age, gender } = req.body;
    const bmi = (weight / ((height / 100) * (height / 100))).toFixed(1);
    let category = '';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi < 25) category = 'Normal weight';
    else if (bmi < 30) category = 'Overweight';
    else category = 'Obese';

    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.Int, req.user.id)
      .input('weight', sql.Decimal(5,2), weight)
      .input('height', sql.Decimal(5,2), height)
      .input('age', sql.Int, age)
      .input('gender', sql.NVarChar, gender)
      .query('UPDATE Users SET weight=@weight, height=@height, age=@age, gender=@gender WHERE id=@id');

    res.json({ bmi, category, weight, height });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;