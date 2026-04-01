import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function MealPlanner() {
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({ day_name: 'Monday', meal_type: 'Breakfast', food_name: '', calories: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const meals = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  useEffect(() => { fetchPlans(); }, []);

  const fetchPlans = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/mealplan/week', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlans(res.data);
    } catch (err) { console.log(err); }
  };

  const handleAdd = async () => {
    try {
      await axios.post('http://localhost:5000/api/mealplan/add', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Meal added to plan!');
      setForm({ ...form, food_name: '', calories: '' });
      fetchPlans();
    } catch (err) { console.log(err); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/mealplan/remove/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPlans();
    } catch (err) { console.log(err); }
  };

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h2 style={styles.logo}>Arogya Veda⚕️</h2>
        <div style={styles.navLinks}>
          <span style={styles.navItem} onClick={() => navigate('/dashboard')}>Dashboard</span>
          <span style={styles.navItem} onClick={() => navigate('/bmi')}>BMI</span>
          <span style={styles.navItem} onClick={() => navigate('/progress')}>Progress</span>
          <span style={styles.navItem} onClick={() => navigate('/goals')}>Goals</span>
          <span style={styles.navItem} onClick={() => navigate('/water')}>Water</span>
          <span style={styles.navItem} onClick={() => navigate('/workout')}>Workout</span>
          <span style={styles.navItem} onClick={() => navigate('/mealplanner')}>Meal Plan</span>
          <span style={styles.navItem} onClick={() => { localStorage.clear(); navigate('/login'); }}>Logout</span>
        </div>
      </div>

      <div style={styles.content}>
        <h2 style={styles.title}>Weekly Meal Planner</h2>

        <div style={styles.box}>
          <h3 style={styles.subtitle}>Add Meal to Plan</h3>
          <div style={styles.grid}>
            <div style={styles.field}>
              <label style={styles.label}>Day</label>
              <select style={styles.input} value={form.day_name} onChange={(e) => setForm({ ...form, day_name: e.target.value })}>
                {days.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Meal Type</label>
              <select style={styles.input} value={form.meal_type} onChange={(e) => setForm({ ...form, meal_type: e.target.value })}>
                {meals.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Food Name</label>
              <input style={styles.input} type="text" placeholder="e.g. Oatmeal"
                value={form.food_name} onChange={(e) => setForm({ ...form, food_name: e.target.value })} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Calories</label>
              <input style={styles.input} type="number" placeholder="e.g. 300"
                value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
            </div>
          </div>
          <button style={styles.button} onClick={handleAdd}>Add to Plan</button>
          {message && <p style={styles.message}>{message}</p>}
        </div>

        <div style={styles.weekGrid}>
          {days.map(day => (
            <div key={day} style={styles.dayCard}>
              <h4 style={styles.dayTitle}>{day}</h4>
              {meals.map(meal => {
                const items = plans.filter(p => p.day_name === day && p.meal_type === meal);
                return (
                  <div key={meal} style={styles.mealSection}>
                    <p style={styles.mealLabel}>{meal}</p>
                    {items.length === 0 ? (
                      <p style={styles.empty}>-</p>
                    ) : (
                      items.map((item, i) => (
                        <div key={i} style={styles.mealItem}>
                          <span>{item.food_name} ({item.calories} kcal)</span>
                          <button style={styles.deleteBtn} onClick={() => handleDelete(item.id)}>x</button>
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8' },
  navbar: { background: '#2d6a4f', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' },
  logo: { color: 'white', margin: 0 },
  navLinks: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  navItem: { color: 'white', cursor: 'pointer', fontSize: '14px' },
  content: { padding: '40px', maxWidth: '1200px', margin: '0 auto' },
  title: { color: '#2d6a4f', marginBottom: '24px' },
  subtitle: { color: '#2d6a4f', marginBottom: '16px' },
  box: { background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '24px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '16px', marginBottom: '16px' },
  field: { display: 'flex', flexDirection: 'column' },
  label: { marginBottom: '6px', fontWeight: '500', color: '#444', fontSize: '14px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' },
  button: { width: '100%', padding: '12px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' },
  message: { color: 'green', marginTop: '12px', textAlign: 'center' },
  weekGrid: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px' },
  dayCard: { background: 'white', borderRadius: '12px', padding: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  dayTitle: { color: '#2d6a4f', margin: '0 0 12px', textAlign: 'center', borderBottom: '2px solid #2d6a4f', paddingBottom: '8px' },
  mealSection: { marginBottom: '8px' },
  mealLabel: { fontWeight: 'bold', fontSize: '11px', color: '#888', margin: '4px 0', textTransform: 'uppercase' },
  mealItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', padding: '4px 0' },
  deleteBtn: { background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', padding: '2px 6px', cursor: 'pointer', fontSize: '10px' },
  empty: { color: '#ccc', fontSize: '12px', margin: '2px 0' }
};

export default MealPlanner;