import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function FoodLog() {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState('');
  const [mealType, setMealType] = useState('Breakfast');
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) navigate('/login');
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/food/logs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLogs(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSearch = async () => {
    try {
      const res = await axios.get(
        `https://api.nal.usda.gov/fdc/v1/foods/search?query=${search}&api_key=uUXGccG9yqiUs3aXiNmsP90YpYvicVrlEpuwmphz`
      );
      setResults(res.data.foods.slice(0, 5));
    } catch (err) {
      console.log(err);
    }
  };

  const handleLog = async (food) => {
    try {
      const nutrients = food.foodNutrients;
      const getN = (name) => {
        const n = nutrients.find(n => n.nutrientName?.includes(name));
        return n ? Math.round(n.value) : 0;
      };

      await axios.post('http://localhost:5000/api/food/log', {
        food_name: food.description,
        calories: getN('Energy'),
        protein: getN('Protein'),
        carbs: getN('Carbohydrate'),
        fat: getN('Total lipid'),
        meal_type: mealType
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage(`${food.description} logged!`);
      setResults([]);
      setSearch('');
      fetchLogs();
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/food/log/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Food removed!');
      fetchLogs();
    } catch (err) {
      console.log(err);
    }
  };

  const totalCalories = logs.reduce((sum, log) => sum + log.calories, 0);
  const totalProtein = logs.reduce((sum, log) => sum + Number(log.protein), 0);
  const totalCarbs = logs.reduce((sum, log) => sum + Number(log.carbs), 0);
  const totalFat = logs.reduce((sum, log) => sum + Number(log.fat), 0);
  const calorieGoal = 1200;
  const caloriePercent = Math.min((totalCalories / calorieGoal) * 100, 100);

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
        <h2 style={styles.title}>Today's Food Log</h2>

        <div style={styles.summaryCards}>
          <div style={styles.card}><p>Calories</p><h3>{totalCalories} / {calorieGoal}</h3></div>
          <div style={styles.card}><p>Protein</p><h3>{totalProtein}g</h3></div>
          <div style={styles.card}><p>Carbs</p><h3>{totalCarbs}g</h3></div>
          <div style={styles.card}><p>Fat</p><h3>{totalFat}g</h3></div>
        </div>

        <div style={styles.progressBox}>
          <p style={styles.progressLabel}>Calorie Progress — {totalCalories} / {calorieGoal} kcal</p>
          <div style={styles.progressBg}>
            <div style={{ ...styles.progressFill, width: `${caloriePercent}%`, background: caloriePercent > 90 ? '#e63946' : '#2d6a4f' }}/>
          </div>
        </div>

        <div style={styles.searchRow}>
          <input
            style={styles.input}
            type="text"
            placeholder="Search food (e.g. apple, rice, chicken)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <select style={styles.select} value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option>Breakfast</option>
            <option>Lunch</option>
            <option>Dinner</option>
            <option>Snack</option>
          </select>
          <button style={styles.searchBtn} onClick={handleSearch}>Search</button>
        </div>

        {message && <p style={styles.message}>{message}</p>}

        {results.length > 0 && (
          <div style={styles.results}>
            {results.map((food, i) => (
              <div key={i} style={styles.resultItem}>
                <span>{food.description}</span>
                <button style={styles.addBtn} onClick={() => handleLog(food)}>+ Add</button>
              </div>
            ))}
          </div>
        )}

        <h3 style={styles.subtitle}>Logged Foods</h3>
        {logs.length === 0 ? (
          <p style={styles.empty}>No foods logged yet. Search and add food above!</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Food</th>
                <th style={styles.th}>Calories</th>
                <th style={styles.th}>Protein</th>
                <th style={styles.th}>Carbs</th>
                <th style={styles.th}>Fat</th>
                <th style={styles.th}>Meal</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={i} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                  <td style={styles.td}>{log.food_name}</td>
                  <td style={styles.td}>{log.calories}</td>
                  <td style={styles.td}>{log.protein}g</td>
                  <td style={styles.td}>{log.carbs}g</td>
                  <td style={styles.td}>{log.fat}g</td>
                  <td style={styles.td}>{log.meal_type}</td>
                  <td style={styles.td}>
                    <button style={styles.deleteBtn} onClick={() => handleDelete(log.id)}>Delete</button>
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
  subtitle: { color: '#2d6a4f', marginTop: '32px', marginBottom: '16px' },
  summaryCards: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' },
  card: { background: 'white', padding: '16px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  progressBox: { background: 'white', padding: '16px 20px', borderRadius: '12px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  progressLabel: { margin: '0 0 8px', fontSize: '14px', color: '#555' },
  progressBg: { background: '#e0e0e0', borderRadius: '8px', height: '16px', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: '8px', transition: 'width 0.4s ease' },
  searchRow: { display: 'flex', gap: '12px', marginBottom: '16px' },
  input: { flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' },
  select: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', background: 'white' },
  searchBtn: { padding: '12px 24px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  message: { color: 'green', marginBottom: '12px' },
  results: { background: 'white', borderRadius: '8px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  resultItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #eee' },
  addBtn: { background: '#2d6a4f', color: 'white', border: 'none', padding: '6px 16px', borderRadius: '6px', cursor: 'pointer' },
  deleteBtn: { background: '#e63946', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
  table: { width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '12px', overflow: 'hidden' },
  th: { background: '#2d6a4f', color: 'white', padding: '12px', textAlign: 'left' },
  td: { padding: '12px', textAlign: 'left' },
  rowEven: { background: 'white' },
  rowOdd: { background: '#f9f9f9' },
  empty: { color: '#888', textAlign: 'center', padding: '32px' }
};

export default FoodLog;