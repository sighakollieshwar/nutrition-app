import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Workout() {
  const [form, setForm] = useState({ exercise_name: '', duration_mins: '', calories_burned: '' });
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const exercises = [
    { name: 'Running', cal_per_min: 10 },
    { name: 'Walking', cal_per_min: 4 },
    { name: 'Cycling', cal_per_min: 8 },
    { name: 'Swimming', cal_per_min: 9 },
    { name: 'Yoga', cal_per_min: 3 },
    { name: 'Weight Training', cal_per_min: 6 }
  ];

  useEffect(() => { fetchLogs(); }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/workout/logs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLogs(res.data);
    } catch (err) { console.log(err); }
  };

  const handleDurationChange = (duration) => {
    const ex = exercises.find(e => e.name === form.exercise_name);
    const cal = ex ? ex.cal_per_min * duration : 0;
    setForm({ ...form, duration_mins: duration, calories_burned: cal });
  };

  const handleLog = async () => {
    try {
      await axios.post('http://localhost:5000/api/workout/log', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Workout logged!');
      setForm({ exercise_name: '', duration_mins: '', calories_burned: '' });
      fetchLogs();
    } catch (err) { console.log(err); }
  };

  const totalCalories = logs.reduce((sum, log) => sum + log.calories_burned, 0);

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
        <h2 style={styles.title}>Workout Tracker</h2>

        <div style={styles.statCard}>
          <h3>Total Calories Burned Today</h3>
          <p style={styles.statNum}>{totalCalories} kcal</p>
        </div>

        <div style={styles.box}>
          <h3 style={styles.subtitle}>Log Workout</h3>
          <div style={styles.grid}>
            <div style={styles.field}>
              <label style={styles.label}>Exercise</label>
              <select style={styles.input} value={form.exercise_name}
                onChange={(e) => setForm({ ...form, exercise_name: e.target.value })}>
                <option value="">Select exercise</option>
                {exercises.map(e => <option key={e.name}>{e.name}</option>)}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Duration (mins)</label>
              <input style={styles.input} type="number" placeholder="e.g. 30"
                value={form.duration_mins} onChange={(e) => handleDurationChange(e.target.value)} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Calories Burned</label>
              <input style={styles.input} type="number" placeholder="Auto calculated"
                value={form.calories_burned} onChange={(e) => setForm({ ...form, calories_burned: e.target.value })} />
            </div>
          </div>
          <button style={styles.button} onClick={handleLog}>Log Workout</button>
          {message && <p style={styles.message}>{message}</p>}
        </div>

        <div style={styles.box}>
          <h3 style={styles.subtitle}>Recent Workouts</h3>
          {logs.length === 0 ? (
            <p style={styles.empty}>No workouts logged yet!</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Exercise</th>
                  <th style={styles.th}>Duration</th>
                  <th style={styles.th}>Calories</th>
                  <th style={styles.th}>Date</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={i} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                    <td style={styles.td}>{log.exercise_name}</td>
                    <td style={styles.td}>{log.duration_mins} mins</td>
                    <td style={styles.td}>{log.calories_burned} kcal</td>
                    <td style={styles.td}>{new Date(log.log_date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
  statCard: { background: '#2d6a4f', color: 'white', padding: '24px', borderRadius: '12px', textAlign: 'center', marginBottom: '24px' },
  statNum: { fontSize: '48px', fontWeight: 'bold', margin: 0 },
  box: { background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '24px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' },
  field: { display: 'flex', flexDirection: 'column' },
  label: { marginBottom: '6px', fontWeight: '500', color: '#444', fontSize: '14px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' },
  button: { width: '100%', padding: '12px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' },
  message: { color: 'green', marginTop: '12px', textAlign: 'center' },
  empty: { color: '#888', textAlign: 'center', padding: '16px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#2d6a4f', color: 'white', padding: '12px', textAlign: 'left' },
  td: { padding: '12px', textAlign: 'left', borderBottom: '1px solid #eee' },
  rowEven: { background: 'white' },
  rowOdd: { background: '#f9f9f9' }
};

export default Workout;