import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Water() {
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState('');
  const goal = 3000;
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => { fetchTotal(); }, []);

  const fetchTotal = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/water/today', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTotal(res.data.total_ml);
    } catch (err) { console.log(err); }
  };

  const addWater = async (amount) => {
    try {
      await axios.post('http://localhost:5000/api/water/log', { amount_ml: amount }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage(`+${amount}ml added!`);
      fetchTotal();
    } catch (err) { console.log(err); }
  };

  const percent = Math.min((total / goal) * 100, 100).toFixed(0);
  const glasses = Math.floor(total / 250);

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
        <h2 style={styles.title}>Water Intake Tracker</h2>

        <div style={styles.box}>
          <div style={styles.waterDisplay}>
            <div style={styles.waterCircle}>
              <div style={styles.waterAmount}>{total}ml</div>
              <div style={styles.waterGoal}>of {goal}ml</div>
            </div>
          </div>

          <div style={styles.progressBg}>
            <div style={{ ...styles.progressFill, width: `${percent}%` }} />
          </div>
          <p style={styles.progressText}>{percent}% of daily goal — {glasses} glasses</p>

          {message && <p style={styles.message}>{message}</p>}

          <div style={styles.buttons}>
            {[150, 250, 350, 500].map(amount => (
              <button key={amount} style={styles.waterBtn} onClick={() => addWater(amount)}>
                +{amount}ml
              </button>
            ))}
          </div>

          <div style={styles.glassGrid}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} style={{
                ...styles.glass,
                background: i < glasses ? '#2d6a4f' : '#e0e0e0',
                color: i < glasses ? 'white' : '#888'
              }}>
                {i < glasses ? '💧' : '○'}
              </div>
            ))}
          </div>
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
  content: { padding: '40px', maxWidth: '600px', margin: '0 auto' },
  title: { color: '#2d6a4f', marginBottom: '24px' },
  box: { background: 'white', padding: '32px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  waterDisplay: { display: 'flex', justifyContent: 'center', marginBottom: '24px' },
  waterCircle: { width: '160px', height: '160px', borderRadius: '50%', background: '#e8f4fd', border: '6px solid #2d6a4f', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  waterAmount: { fontSize: '28px', fontWeight: 'bold', color: '#2d6a4f' },
  waterGoal: { fontSize: '13px', color: '#888' },
  progressBg: { background: '#e0e0e0', borderRadius: '8px', height: '16px', marginBottom: '8px' },
  progressFill: { height: '100%', background: '#2d6a4f', borderRadius: '8px', transition: 'width 0.4s' },
  progressText: { textAlign: 'center', color: '#666', fontSize: '14px', marginBottom: '16px' },
  message: { color: '#2d6a4f', textAlign: 'center', fontWeight: 'bold', marginBottom: '12px' },
  buttons: { display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '24px' },
  waterBtn: { padding: '12px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  glassGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px' },
  glass: { padding: '12px', borderRadius: '8px', textAlign: 'center', fontSize: '20px' }
};

export default Water;