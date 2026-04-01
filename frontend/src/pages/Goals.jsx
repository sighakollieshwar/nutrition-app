import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Goals() {
  const [form, setForm] = useState({ goal_type: 'Weight Loss', target_weight: '', current_weight: '', target_date: '' });
  const [goals, setGoals] = useState([]);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => { fetchGoals(); }, []);

  const fetchGoals = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/goals/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGoals(res.data);
    } catch (err) { console.log(err); }
  };

  const handleSet = async () => {
    try {
      await axios.post('http://localhost:5000/api/goals/set', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Goal set successfully!');
      fetchGoals();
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
        <h2 style={styles.title}>Goal Setting</h2>

        <div style={styles.box}>
          <h3 style={styles.subtitle}>Set New Goal</h3>
          <div style={styles.grid}>
            <div style={styles.field}>
              <label style={styles.label}>Goal Type</label>
              <select style={styles.input} value={form.goal_type} onChange={(e) => setForm({ ...form, goal_type: e.target.value })}>
                <option>Weight Loss</option>
                <option>Weight Gain</option>
                <option>Maintain Weight</option>
                <option>Build Muscle</option>
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Current Weight (kg)</label>
              <input style={styles.input} type="number" placeholder="e.g. 80"
                value={form.current_weight} onChange={(e) => setForm({ ...form, current_weight: e.target.value })} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Target Weight (kg)</label>
              <input style={styles.input} type="number" placeholder="e.g. 70"
                value={form.target_weight} onChange={(e) => setForm({ ...form, target_weight: e.target.value })} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Target Date</label>
              <input style={styles.input} type="date"
                value={form.target_date} onChange={(e) => setForm({ ...form, target_date: e.target.value })} />
            </div>
          </div>
          <button style={styles.button} onClick={handleSet}>Set Goal</button>
          {message && <p style={styles.message}>{message}</p>}
        </div>

        <div style={styles.box}>
          <h3 style={styles.subtitle}>My Goals</h3>
          {goals.length === 0 ? (
            <p style={styles.empty}>No goals set yet!</p>
          ) : (
            goals.map((goal, i) => {
              const diff = (goal.current_weight - goal.target_weight).toFixed(1);
              const progress = Math.min(100, Math.max(0, ((goal.current_weight - goal.target_weight) / goal.current_weight) * 100)).toFixed(0);
              return (
                <div key={i} style={styles.goalCard}>
                  <div style={styles.goalHeader}>
                    <span style={styles.goalType}>{goal.goal_type}</span>
                    <span style={styles.goalDate}>Target: {new Date(goal.target_date).toLocaleDateString()}</span>
                  </div>
                  <div style={styles.goalInfo}>
                    <span>Current: {goal.current_weight} kg</span>
                    <span>Target: {goal.target_weight} kg</span>
                    <span>To go: {diff} kg</span>
                  </div>
                  <div style={styles.progressBg}>
                    <div style={{ ...styles.progressFill, width: `${progress}%` }} />
                  </div>
                </div>
              );
            })
          )}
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
  content: { padding: '40px', maxWidth: '800px', margin: '0 auto' },
  title: { color: '#2d6a4f', marginBottom: '24px' },
  subtitle: { color: '#2d6a4f', marginBottom: '16px' },
  box: { background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '24px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  field: { display: 'flex', flexDirection: 'column' },
  label: { marginBottom: '6px', fontWeight: '500', color: '#444', fontSize: '14px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' },
  button: { width: '100%', padding: '12px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' },
  message: { color: 'green', marginTop: '12px', textAlign: 'center' },
  empty: { color: '#888', textAlign: 'center', padding: '16px' },
  goalCard: { border: '1px solid #eee', borderRadius: '8px', padding: '16px', marginBottom: '12px' },
  goalHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' },
  goalType: { fontWeight: 'bold', color: '#2d6a4f' },
  goalDate: { color: '#888', fontSize: '13px' },
  goalInfo: { display: 'flex', gap: '24px', marginBottom: '12px', fontSize: '14px' },
  progressBg: { background: '#e0e0e0', borderRadius: '8px', height: '10px' },
  progressFill: { height: '100%', background: '#2d6a4f', borderRadius: '8px' }
};

export default Goals;