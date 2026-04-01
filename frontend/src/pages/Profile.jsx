import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Profile() {
  const [form, setForm] = useState({ name: '', calorie_goal: 2000 });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!token) navigate('/login');
    if (user) setForm({ name: user.name, calorie_goal: user.calorie_goal || 2000 });
  }, []);

  const handleSave = async () => {
    try {
      await axios.put('http://localhost:5000/api/auth/profile', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const updatedUser = { ...user, ...form };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage('Error updating profile');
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
        <h2 style={styles.title}>My Profile</h2>

        <div style={styles.box}>
          <div style={styles.field}>
            <label style={styles.label}>Full Name</label>
            <input
              style={styles.input}
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              style={{ ...styles.input, background: '#f5f5f5' }}
              type="email"
              value={user?.email || ''}
              disabled
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Daily Calorie Goal</label>
            <input
              style={styles.input}
              type="number"
              value={form.calorie_goal}
              onChange={(e) => setForm({ ...form, calorie_goal: parseInt(e.target.value) })}
            />
          </div>

          <button style={styles.button} onClick={handleSave}>Save Changes</button>
          {message && <p style={styles.message}>{message}</p>}
        </div>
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
  content: { padding: '40px', maxWidth: '600px', margin: '0 auto' },
  title: { color: '#2d6a4f', marginBottom: '24px' },
  box: { background: 'white', padding: '32px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  field: { marginBottom: '20px' },
  label: { display: 'block', marginBottom: '6px', fontWeight: '500', color: '#444' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box' },
  button: { width: '100%', padding: '12px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' },
  message: { textAlign: 'center', marginTop: '12px', color: 'green' }
};

export default Profile;