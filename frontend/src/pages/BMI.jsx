import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function BMI() {
  const [form, setForm] = useState({ weight: '', height: '', age: '', gender: 'Male' });
  const [result, setResult] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleCalculate = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/bmi/calculate', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const getBMIColor = (bmi) => {
    if (bmi < 18.5) return '#3498db';
    if (bmi < 25) return '#2ecc71';
    if (bmi < 30) return '#f39c12';
    return '#e74c3c';
  };

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h2 style={styles.logo}>Nutrition App</h2>
        <div style={styles.navLinks}>
          <span style={styles.navItem} onClick={() => navigate('/dashboard')}>Dashboard</span>
          <span style={styles.navItem} onClick={() => navigate('/foodlog')}>Food Log</span>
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
        <h2 style={styles.title}>BMI Calculator</h2>

        <div style={styles.box}>
          <div style={styles.grid}>
            <div style={styles.field}>
              <label style={styles.label}>Weight (kg)</label>
              <input style={styles.input} type="number" placeholder="e.g. 70"
                value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Height (cm)</label>
              <input style={styles.input} type="number" placeholder="e.g. 175"
                value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Age</label>
              <input style={styles.input} type="number" placeholder="e.g. 25"
                value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Gender</label>
              <select style={styles.input} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>
          </div>
          <button style={styles.button} onClick={handleCalculate}>Calculate BMI</button>
        </div>

        {result && (
          <div style={styles.resultBox}>
            <h2 style={{ ...styles.bmiNumber, color: getBMIColor(result.bmi) }}>
              BMI: {result.bmi}
            </h2>
            <div style={{ ...styles.badge, background: getBMIColor(result.bmi) }}>
              {result.category}
            </div>
            <div style={styles.bmiScale}>
              <div style={styles.scaleItem}>
                <div style={{ ...styles.scaleColor, background: '#3498db' }}></div>
                <span>Underweight &lt; 18.5</span>
              </div>
              <div style={styles.scaleItem}>
                <div style={{ ...styles.scaleColor, background: '#2ecc71' }}></div>
                <span>Normal 18.5 - 24.9</span>
              </div>
              <div style={styles.scaleItem}>
                <div style={{ ...styles.scaleColor, background: '#f39c12' }}></div>
                <span>Overweight 25 - 29.9</span>
              </div>
              <div style={styles.scaleItem}>
                <div style={{ ...styles.scaleColor, background: '#e74c3c' }}></div>
                <span>Obese &gt; 30</span>
              </div>
            </div>
          </div>
        )}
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
  content: { padding: '40px', maxWidth: '700px', margin: '0 auto' },
  title: { color: '#2d6a4f', marginBottom: '24px' },
  box: { background: 'white', padding: '32px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '24px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' },
  field: { display: 'flex', flexDirection: 'column' },
  label: { marginBottom: '6px', fontWeight: '500', color: '#444', fontSize: '14px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' },
  button: { width: '100%', padding: '14px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' },
  resultBox: { background: 'white', padding: '32px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  bmiNumber: { fontSize: '48px', fontWeight: 'bold', margin: '0 0 16px' },
  badge: { display: 'inline-block', color: 'white', padding: '8px 24px', borderRadius: '20px', fontSize: '18px', marginBottom: '24px' },
  bmiScale: { display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap', marginTop: '16px' },
  scaleItem: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' },
  scaleColor: { width: '16px', height: '16px', borderRadius: '50%' }
};

export default BMI;