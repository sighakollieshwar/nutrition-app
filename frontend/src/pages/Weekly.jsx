import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Weekly() {
  const [weeklyData, setWeeklyData] = useState([]);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) navigate('/login');
    fetchWeekly();
  }, []);

  const fetchWeekly = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/food/weekly', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWeeklyData(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h2 style={styles.logo}>Arogya Veda⚕️</h2>
        <div style={styles.navLinks}>
          <span style={styles.navItem} onClick={() => navigate('/dashboard')}>Dashboard</span>
          <span style={styles.navItem} onClick={() => navigate('/foodlog')}>Food Log</span>
          <span style={styles.navItem} onClick={() => navigate('/profile')}>Profile</span>
          <span style={styles.navItem} onClick={() => navigate('/weekly')}>Weekly</span>
          <span style={styles.navItem} onClick={() => { localStorage.clear(); navigate('/login'); }}>Logout</span>
        </div>
      </div>

      <div style={styles.content}>
        <h2 style={styles.title}>Weekly Report</h2>

        {weeklyData.length === 0 ? (
          <p style={styles.empty}>No data for this week yet. Start logging food!</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Calories</th>
                <th style={styles.th}>Protein</th>
                <th style={styles.th}>Carbs</th>
                <th style={styles.th}>Fat</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {weeklyData.map((day, i) => (
                <tr key={i} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                  <td style={styles.td}>{new Date(day.log_date).toLocaleDateString()}</td>
                  <td style={styles.td}>{day.total_calories}</td>
                  <td style={styles.td}>{Math.round(day.total_protein)}g</td>
                  <td style={styles.td}>{Math.round(day.total_carbs)}g</td>
                  <td style={styles.td}>{Math.round(day.total_fat)}g</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      background: day.total_calories <= 2000 ? '#d4edda' : '#f8d7da',
                      color: day.total_calories <= 2000 ? '#155724' : '#721c24'
                    }}>
                      {day.total_calories <= 2000 ? 'On Track' : 'Over Goal'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8' },
  navbar: { background: '#2d6a4f', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  logo: { color: 'white', margin: 0 },
  navLinks: { display: 'flex', gap: '24px' },
  navItem: { color: 'white', cursor: 'pointer', fontSize: '15px' },
  content: { padding: '40px', maxWidth: '900px', margin: '0 auto' },
  title: { color: '#2d6a4f', marginBottom: '24px' },
  empty: { color: '#888', textAlign: 'center', padding: '32px' },
  table: { width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  th: { background: '#2d6a4f', color: 'white', padding: '12px', textAlign: 'left' },
  td: { padding: '12px', textAlign: 'left' },
  rowEven: { background: 'white' },
  rowOdd: { background: '#f9f9f9' },
  badge: { padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' }
};

export default Weekly;