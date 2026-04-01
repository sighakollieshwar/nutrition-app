import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';

function Dashboard() {
  const [user, setUser] = useState(null);
  const [todayStats, setTodayStats] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  const [water, setWater] = useState(0);
  const [workoutCal, setWorkoutCal] = useState(0);
  const [weeklyData, setWeeklyData] = useState([]);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { navigate('/login'); return; }
    setUser(JSON.parse(stored));
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [foodRes, waterRes, workoutRes, weeklyRes] = await Promise.all([
        axios.get('http://localhost:5000/api/food/logs', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:5000/api/water/today', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:5000/api/workout/logs', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:5000/api/food/weekly', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const logs = foodRes.data;
      setTodayStats({
        calories: logs.reduce((s, l) => s + l.calories, 0),
        protein: logs.reduce((s, l) => s + Number(l.protein), 0),
        carbs: logs.reduce((s, l) => s + Number(l.carbs), 0),
        fat: logs.reduce((s, l) => s + Number(l.fat), 0)
      });
      setWater(waterRes.data.total_ml || 0);
      const todayWorkouts = workoutRes.data.filter(w => {
        const d = new Date(w.log_date).toDateString();
        return d === new Date().toDateString();
      });
      setWorkoutCal(todayWorkouts.reduce((s, w) => s + w.calories_burned, 0));
      setWeeklyData(weeklyRes.data.map(d => ({
        date: new Date(d.log_date).toLocaleDateString('en', { weekday: 'short' }),
        calories: d.total_calories,
        protein: Math.round(d.total_protein),
        carbs: Math.round(d.total_carbs),
        fat: Math.round(d.total_fat)
      })).reverse());
    } catch (err) { console.log(err); }
  };

  const calorieGoal = user?.daily_calorie_goal || 2000;
  const caloriePercent = Math.min((todayStats.calories / calorieGoal) * 100, 100).toFixed(0);
  const waterPercent = Math.min((water / 3000) * 100, 100).toFixed(0);

  const macroData = [
    { name: 'Protein', value: Math.round(todayStats.protein), color: '#3498db' },
    { name: 'Carbs', value: Math.round(todayStats.carbs), color: '#2ecc71' },
    { name: 'Fat', value: Math.round(todayStats.fat), color: '#e74c3c' }
  ];

  const features = [
    { title: 'Food Log', icon: '🍽️', desc: 'Track daily meals', path: '/foodlog', color: '#2d6a4f' },
    { title: 'BMI Calculator', icon: '⚖️', desc: 'Check your BMI', path: '/bmi', color: '#3498db' },
    { title: 'Weight Progress', icon: '📈', desc: 'Track your weight', path: '/progress', color: '#9b59b6' },
    { title: 'Goal Setting', icon: '🎯', desc: 'Set health goals', path: '/goals', color: '#e67e22' },
    { title: 'Water Tracker', icon: '💧', desc: 'Track hydration', path: '/water', color: '#1abc9c' },
    { title: 'Workout Tracker', icon: '💪', desc: 'Log exercises', path: '/workout', color: '#e74c3c' },
    { title: 'Meal Planner', icon: '📅', desc: 'Plan weekly meals', path: '/mealplanner', color: '#f39c12' },
    { title: 'Weekly Report', icon: '📊', desc: 'View weekly stats', path: '/weekly', color: '#2ecc71' },
    { title: 'Profile', icon: '👤', desc: 'Update your profile', path: '/profile', color: '#34495e' }
  ];

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h2 style={styles.logo}>Arogya Veda ⚕️</h2>
        <div style={styles.navLinks}>
          <span style={styles.navItem} onClick={() => navigate('/dashboard')}>Dashboard</span>
          <span style={styles.navItem} onClick={() => navigate('/foodlog')}>Food Log</span>
          <span style={styles.navItem} onClick={() => navigate('/bmi')}>BMI</span>
          <span style={styles.navItem} onClick={() => navigate('/progress')}>Progress</span>
          <span style={styles.navItem} onClick={() => navigate('/goals')}>Goals</span>
          <span style={styles.navItem} onClick={() => navigate('/water')}>Water</span>
          <span style={styles.navItem} onClick={() => navigate('/workout')}>Workout</span>
          <span style={styles.navItem} onClick={() => navigate('/mealplanner')}>Meal Plan</span>
          <span style={styles.navItem} onClick={() => navigate('/weekly')}>Weekly</span>
          <span style={styles.navItem} onClick={() => navigate('/profile')}>Profile</span>
          <span style={styles.navItem} onClick={() => { localStorage.clear(); navigate('/login'); }}>Logout</span>
        </div>
      </div>

      <div style={styles.content}>
        <h1 style={styles.welcome}>Welcome, {user?.name}! 👋</h1>

        {/* Stats Row */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Calories Today</p>
            <p style={styles.statNum}>{todayStats.calories} <span style={styles.statGoal}>/ {calorieGoal}</span></p>
            <div style={styles.progressBg}>
              <div style={{ ...styles.progressFill, width: `${caloriePercent}%`, background: caloriePercent > 90 ? '#e74c3c' : '#2d6a4f' }} />
            </div>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Protein</p>
            <p style={styles.statNum}>{todayStats.protein.toFixed(0)}g</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Carbs</p>
            <p style={styles.statNum}>{todayStats.carbs.toFixed(0)}g</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Fat</p>
            <p style={styles.statNum}>{todayStats.fat.toFixed(0)}g</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Water Today</p>
            <p style={styles.statNum}>{water}ml</p>
            <div style={styles.progressBg}>
              <div style={{ ...styles.progressFill, width: `${waterPercent}%`, background: '#1abc9c' }} />
            </div>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Calories Burned</p>
            <p style={styles.statNum}>{workoutCal} kcal</p>
          </div>
        </div>

        {/* Charts Row */}
        <div style={styles.chartsRow}>

          {/* Weekly Calories Bar Chart */}
          <div style={styles.chartBox}>
            <h3 style={styles.chartTitle}>Weekly Calories</h3>
            {weeklyData.length === 0 ? (
              <p style={styles.noData}>Log food to see chart</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="calories" fill="#2d6a4f" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Macro Pie Chart */}
          <div style={styles.chartBox}>
            <h3 style={styles.chartTitle}>Today's Macros</h3>
            {todayStats.protein === 0 && todayStats.carbs === 0 && todayStats.fat === 0 ? (
              <p style={styles.noData}>Log food to see chart</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={macroData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}g`}>
                    {macroData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Weekly Macros Line Chart */}
          <div style={styles.chartBox}>
            <h3 style={styles.chartTitle}>Weekly Macros Trend</h3>
            {weeklyData.length === 0 ? (
              <p style={styles.noData}>Log food to see chart</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="protein" stroke="#3498db" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="carbs" stroke="#2ecc71" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="fat" stroke="#e74c3c" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Features Grid */}
        <h2 style={styles.sectionTitle}>Features</h2>
        <div style={styles.featuresGrid}>
          {features.map((f, i) => (
            <div key={i} style={{ ...styles.featureCard, borderTop: `4px solid ${f.color}` }}
              onClick={() => navigate(f.path)}>
              <div style={styles.featureIcon}>{f.icon}</div>
              <h3 style={{ ...styles.featureTitle, color: f.color }}>{f.title}</h3>
              <p style={styles.featureDesc}>{f.desc}</p>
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
  logo: { color: 'white', margin: 0, fontSize: '20px' },
  navLinks: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  navItem: { color: 'white', cursor: 'pointer', fontSize: '13px' },
  content: { padding: '40px', maxWidth: '1200px', margin: '0 auto' },
  welcome: { color: '#2d6a4f', marginBottom: '24px', fontSize: '28px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '16px', marginBottom: '32px' },
  statCard: { background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  statLabel: { color: '#888', fontSize: '13px', margin: '0 0 8px' },
  statNum: { fontSize: '24px', fontWeight: 'bold', color: '#2d6a4f', margin: '0 0 8px' },
  statGoal: { fontSize: '14px', color: '#aaa', fontWeight: 'normal' },
  progressBg: { background: '#e0e0e0', borderRadius: '8px', height: '6px' },
  progressFill: { height: '100%', borderRadius: '8px', transition: 'width 0.4s' },
  chartsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' },
  chartBox: { background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  chartTitle: { color: '#2d6a4f', marginBottom: '16px', fontSize: '16px' },
  noData: { color: '#aaa', textAlign: 'center', padding: '60px 0', fontSize: '14px' },
  sectionTitle: { color: '#2d6a4f', marginBottom: '20px' },
  featuresGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' },
  featureCard: { background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', cursor: 'pointer' },
  featureIcon: { fontSize: '36px', marginBottom: '12px' },
  featureTitle: { fontSize: '16px', fontWeight: 'bold', margin: '0 0 8px' },
  featureDesc: { color: '#888', fontSize: '13px', margin: 0 }
};

export default Dashboard;