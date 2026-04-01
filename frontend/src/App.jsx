import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import FoodLog from './pages/FoodLog';
import Weekly from './pages/Weekly';
import Profile from './pages/Profile';
import BMI from './pages/BMI';
import Progress from './pages/Progress';
import Goals from './pages/Goals';
import Water from './pages/Water';
import Workout from './pages/Workout';
import MealPlanner from './pages/MealPlanner';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/foodlog" element={<FoodLog />} />
        <Route path="/weekly" element={<Weekly />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/bmi" element={<BMI />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/water" element={<Water />} />
        <Route path="/workout" element={<Workout />} />
        <Route path="/mealplanner" element={<MealPlanner />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;