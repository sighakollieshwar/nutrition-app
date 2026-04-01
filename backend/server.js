const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');

const authRoutes = require('./routes/auth');
const foodRoutes = require('./routes/food');
const bmiRoutes = require('./routes/bmi');
const weightRoutes = require('./routes/weight');
const waterRoutes = require('./routes/water');
const workoutRoutes = require('./routes/workout');
const goalsRoutes = require('./routes/goals');
const mealplanRoutes = require('./routes/mealplan');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/bmi', bmiRoutes);
app.use('/api/weight', weightRoutes);
app.use('/api/water', waterRoutes);
app.use('/api/workout', workoutRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/mealplan', mealplanRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Nutrition App API is running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
