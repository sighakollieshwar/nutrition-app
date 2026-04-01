import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Progress() {
  const [weight, setWeight] = useState('');
  const [note, setNote] = useState('');
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/weight/logs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLogs(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleLog = async () => {
    try {
      await axios.post('http://localhost:5000/api/weight/log', { weight, note }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Weight logged!');
      setWeight('');
      setNote('');
      fetchLogs();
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
        <h2 style={styles.title}>Weight Progress</h2>

        <div style={styles.box}>
          <h3 style={styles.subtitle}>Log Today's Weight</h3>
          <div style={styles.row}>
            <input style={styles.input} type="number" placeholder="Weight (kg)"
              value={weight} onChange={(e) => setWeight(e.target.value)} />
            <input style={styles.input} type="text" placeholder="Note (optional)"
              value={note} onChange={(e) => setNote(e.target.value)} />
            <button style={styles.button} onClick={handleLog}>Log</button>
          </div>
          {message && <p style={styles.message}>{message}</p>}
        </div>

        <div style={styles.box}>
          <h3 style={styles.subtitle}>Weight History</h3>
          {logs.length === 0 ? (
            <p style={styles.empty}>No weight logs yet!</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Weight (kg)</th>
                  <th style={styles.th}>Note</th>
                  <th style={styles.th}>Change</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => {
                  const prev = logs[i + 1];
                  const change = prev ? (log.weight - prev.weight).toFixed(1) : null;
                  return (
                    <tr key={i} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                      <td style={styles.td}>{new Date(log.log_date).toLocaleDateString()}</td>
                      <td style={styles.td}>{log.weight} kg</td>
                      <td style={styles.td}>{log.note || '-'}</td>
                      <td style={styles.td}>
                        {change !== null && (
                          <span style={{ color: change <= 0 ? '#2ecc71' : '#e74c3c', fontWeight: 'bold' }}>
                            {change > 0 ? '+' : ''}{change} kg
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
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
  box: { background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '24px' },
  row: { display: 'flex', gap: '12px' },
  input: { flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' },
  button: { padding: '12px 24px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  message: { color: 'green', marginTop: '12px' },
  empty: { color: '#888', textAlign: 'center', padding: '16px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#2d6a4f', color: 'white', padding: '12px', textAlign: 'left' },
  td: { padding: '12px', textAlign: 'left', borderBottom: '1px solid #eee' },
  rowEven: { background: 'white' },
  rowOdd: { background: '#f9f9f9' }
};

export default Progress;