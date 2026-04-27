// frontend/src/pages/Admin.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CSVLink } from 'react-csv';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { 
  Users, CreditCard, Gift, TrendingUp, Search, 
  Download, RefreshCw, ChevronDown, ChevronUp, LogOut 
} from 'lucide-react';
import '../App.css';

const COLORS = ['#667eea', '#764ba2', '#4CAF50', '#FF9800', '#f44336', '#2196F3', '#9C27B0'];

const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

function Admin() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [exportData, setExportData] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [bonuses, setBonuses] = useState([]);
  const [bonusAmount, setBonusAmount] = useState('');
  const [bonusDescription, setBonusDescription] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const [promoForm, setPromoForm] = useState({
    title: '', description: '', conditions: '', start_date: '', end_date: ''
  });

  const adminToken = localStorage.getItem('adminToken');

  useEffect(() => {
    if (!adminToken) {
      navigate('/admin-login');
      return;
    }
    fetchStats();
    fetchUsers();
    fetchPromotions();
    fetchExportData();
  }, [adminToken, navigate]);

  const axiosConfig = {
    headers: { Authorization: `Bearer ${adminToken}` }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('https://loyalty-cards-backend-production.up.railway.app/api/admin/stats', axiosConfig);
      setStats(response.data);
    } catch (err) {
      console.error('Ошибка статистики:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('https://loyalty-cards-backend-production.up.railway.app/api/admin/users', axiosConfig);
      setUsers(response.data.users);
    } catch (err) {
      console.error('Ошибка пользователей:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPromotions = async () => {
    try {
      const response = await axios.get('https://loyalty-cards-backend-production.up.railway.app/api/promotions/all', axiosConfig);
      setPromotions(response.data.promotions);
    } catch (err) {
      console.error('Ошибка акций:', err);
    }
  };

  const fetchExportData = async () => {
    try {
      const response = await axios.get('https://loyalty-cards-backend-production.up.railway.app/api/admin/users/export', axiosConfig);
      setExportData(response.data.users);
    } catch (err) {
      console.error('Ошибка экспорта:', err);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.length < 2) {
      fetchUsers();
      return;
    }

    try {
      const response = await axios.get(`https://loyalty-cards-backend-production.up.railway.app/api/admin/users/search?q=${query}`, axiosConfig);
      setUsers(response.data.users);
    } catch (err) {
      console.error('Ошибка поиска:', err);
    }
  };

  const fetchBonuses = async (userId) => {
    try {
      const response = await axios.get(`https://loyalty-cards-backend-production.up.railway.app/api/admin/users/${userId}/bonuses`, axiosConfig);
      setBonuses(response.data.bonuses);
      setSelectedUser(userId);
      setShowHistory(true);
    } catch (err) {
      console.error('Ошибка бонусов:', err);
    }
  };

  const handleAddBonus = async (userId) => {
    if (!bonusAmount) return;
    try {
      await axios.post(`https://loyalty-cards-backend-production.up.railway.app/api/admin/users/${userId}/add-bonus`, {
        amount: parseInt(bonusAmount),
        description: bonusDescription || 'Начисление бонусов'
      }, axiosConfig);
      setSuccess(`✅ Начислено ${bonusAmount} бонусов!`);
      setBonusAmount('');
      setBonusDescription('');
      fetchUsers();
      if (showHistory) fetchBonuses(userId);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeductBonus = async (userId) => {
    if (!bonusAmount) return;
    try {
      await axios.post(`https://loyalty-cards-backend-production.up.railway.app/api/admin/users/${userId}/deduct-bonus`, {
        amount: parseInt(bonusAmount),
        description: bonusDescription || 'Списание бонусов'
      }, axiosConfig);
      setSuccess(`✅ Списано ${bonusAmount} бонусов!`);
      setBonusAmount('');
      setBonusDescription('');
      fetchUsers();
      if (showHistory) fetchBonuses(userId);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleCreatePromo = async (e) => {
    e.preventDefault();
    try {
      await axios.post('https://loyalty-cards-backend-production.up.railway.app/api/promotions', promoForm, axiosConfig);
      setSuccess('✅ Акция создана!');
      setPromoForm({ title: '', description: '', conditions: '', start_date: '', end_date: '' });
      fetchPromotions();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeletePromo = async (id) => {
    if (!window.confirm('Удалить акцию?')) return;
    try {
      await axios.delete(`https://loyalty-cards-backend-production.up.railway.app/api/promotions/${id}`, axiosConfig);
      setSuccess('✅ Акция удалена!');
      fetchPromotions();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Ошибка удаления');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin-login');
  };

  if (loading || !stats) {
    return (
      <div className="container" style={{ textAlign: 'center' }}>
        <h1>Загрузка...</h1>
      </div>
    );
  }

  const tabs = [
    { key: 'dashboard', label: '📊 Дашборд', icon: TrendingUp },
    { key: 'users', label: '👥 Клиенты', icon: Users },
    { key: 'promotions', label: '🎁 Акции', icon: Gift },
  ];

  // Подготовка данных для графиков
  const weekdayData = stats.byWeekday?.map(d => ({
    name: dayNames[parseInt(d.day_of_week)],
    count: parseInt(d.count)
  })) || [];

  const genderData = stats.byGender?.map(d => ({
    name: d.gender === 'male' ? 'Мужчины' : d.gender === 'female' ? 'Женщины' : 'Не указан',
    value: parseInt(d.count),
    color: d.gender === 'male' ? '#667eea' : d.gender === 'female' ? '#e91e63' : '#999'
  })) || [];

  const byDayData = stats.byDay?.map(d => ({
    date: new Date(d.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    count: parseInt(d.count)
  })) || [];

  const ageData = stats.byAge?.map(d => ({
    name: d.age_group,
    count: parseInt(d.count)
  })) || [];

  return (
    <div className="admin-container" style={{ maxWidth: '1000px' }}>
      {/* Заголовок */}
      <div className="dashboard-header">
        <h1>🔧 Админ-панель</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          {exportData.length > 0 && (
            <CSVLink 
              data={exportData} 
              filename="клиенты.csv"
              style={{
                background: '#4CAF50',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '8px',
                textDecoration: 'none',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Download size={16} /> Экспорт
            </CSVLink>
          )}
          <button onClick={handleLogout} style={{ width: 'auto', padding: '8px 16px', fontSize: '13px', background: '#f44336' }}>
            <LogOut size={16} /> Выйти
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      {/* Табы */}
      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.key}
            className={`tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => { setActiveTab(tab.key); setShowHistory(false); }}
          >
            <tab.icon size={16} style={{ marginRight: '5px', display: 'inline' }} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ========== ДАШБОРД ========== */}
      {activeTab === 'dashboard' && (
        <div>
          {/* Карточки статистики */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon"><Users size={28} color="#667eea" /></div>
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">Пользователей</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><CreditCard size={28} color="#764ba2" /></div>
              <div className="stat-value">{stats.totalCards}</div>
              <div className="stat-label">Карт</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><Gift size={28} color="#4CAF50" /></div>
              <div className="stat-value">{stats.totalBonuses}</div>
              <div className="stat-label">Бонусов</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><TrendingUp size={28} color="#FF9800" /></div>
              <div className="stat-value">{stats.activePromotions}</div>
              <div className="stat-label">Активных акций</div>
            </div>
          </div>

          {/* Графики */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginTop: '20px' }}>
            
            {/* Регистрации по дням */}
            <div style={{ background: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #e8e8e8' }}>
              <h3 style={{ marginBottom: '15px' }}>Регистрации за 30 дней</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={byDayData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#667eea" strokeWidth={2} name="Регистраций" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* По дням недели */}
            <div style={{ background: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #e8e8e8' }}>
              <h3 style={{ marginBottom: '15px' }}>По дням недели</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={weekdayData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#764ba2" radius={[4, 4, 0, 0]} name="Регистраций" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Пол */}
            <div style={{ background: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #e8e8e8' }}>
              <h3 style={{ marginBottom: '15px' }}>По полу</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={genderData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {genderData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* По возрасту */}
            <div style={{ background: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #e8e8e8' }}>
              <h3 style={{ marginBottom: '15px' }}>По возрасту</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={ageData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={10} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4CAF50" radius={[4, 4, 0, 0]} name="Пользователей" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Топ пользователей */}
          {stats.topUsers?.length > 0 && (
            <div style={{ marginTop: '20px', background: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #e8e8e8' }}>
              <h3 style={{ marginBottom: '15px' }}>🏆 Топ по бонусам</h3>
              {stats.topUsers.map((user, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: i < stats.topUsers.length - 1 ? '1px solid #eee' : 'none' }}>
                  <span>
                    <strong>#{i + 1}</strong> {user.first_name} {user.last_name}
                    <span style={{ color: '#999', fontSize: '12px', marginLeft: '10px' }}>{user.email || user.phone}</span>
                  </span>
                  <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>{user.balance} бонусов</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========== КЛИЕНТЫ ========== */}
      {activeTab === 'users' && (
        <div>
          {/* Поиск */}
          <div style={{ position: 'relative', marginBottom: '15px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#999' }} />
            <input
              type="text"
              placeholder="Поиск по имени, email, телефону или номеру карты..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              style={{ paddingLeft: '40px' }}
            />
          </div>

          {/* Список */}
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            {users.map(user => (
              <div key={user.id} className={`user-card ${selectedUser === user.id && showHistory ? 'selected' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <strong>{user.last_name} {user.first_name}</strong>
                    {user.middle_name && ` ${user.middle_name}`}
                    <div style={{ fontSize: '13px', color: '#666' }}>{user.phone || user.email}</div>
                    {user.card_number && (
                      <div style={{ fontSize: '12px', color: '#4CAF50', fontFamily: 'monospace' }}>
                        💳 {user.card_number} | {user.balance} бонусов
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={() => fetchBonuses(user.id)}
                      style={{ width: 'auto', padding: '6px 12px', fontSize: '12px' }}
                    >
                      {showHistory && selectedUser === user.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      История
                    </button>
                  </div>
                </div>

                {showHistory && selectedUser === user.id && (
                  <div style={{ marginTop: '15px', borderTop: '1px solid #eee', paddingTop: '15px' }}>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                      <input
                        type="number"
                        placeholder="Сумма"
                        value={bonusAmount}
                        onChange={(e) => setBonusAmount(e.target.value)}
                        style={{ flex: 1, minWidth: '100px' }}
                      />
                      <input
                        type="text"
                        placeholder="Описание"
                        value={bonusDescription}
                        onChange={(e) => setBonusDescription(e.target.value)}
                        style={{ flex: 2, minWidth: '150px' }}
                      />
                      <button onClick={() => handleAddBonus(user.id)} style={{ width: 'auto', background: '#4CAF50', flex: 1 }}>
                        + Начислить
                      </button>
                      <button onClick={() => handleDeductBonus(user.id)} style={{ width: 'auto', background: '#f44336', flex: 1 }}>
                        - Списать
                      </button>
                    </div>

                    {bonuses.length > 0 && (
                      <div style={{ maxHeight: '200px', overflowY: 'auto', marginTop: '10px' }}>
                        {bonuses.map(b => (
                          <div key={b.id} style={{ fontSize: '13px', padding: '6px 0', borderBottom: '1px solid #f5f5f5' }}>
                            <span style={{ color: b.operation_type === 'accrual' ? '#4CAF50' : '#f44336', fontWeight: 'bold' }}>
                              {b.operation_type === 'accrual' ? '+' : '-'}{b.amount}
                            </span>
                            {' '}{b.description}
                            <span style={{ color: '#999', fontSize: '11px', marginLeft: '8px' }}>
                              {new Date(b.created_at).toLocaleString('ru-RU')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========== АКЦИИ ========== */}
      {activeTab === 'promotions' && (
        <div>
          <form onSubmit={handleCreatePromo} style={{
            background: '#f8f9ff', padding: '20px', borderRadius: '16px',
            marginBottom: '20px', border: '1px solid #e0e0e0'
          }}>
            <h3 style={{ marginBottom: '15px' }}>➕ Создать акцию</h3>
            <div className="form-group">
              <input type="text" placeholder="Название" value={promoForm.title}
                onChange={(e) => setPromoForm({...promoForm, title: e.target.value})} required />
            </div>
            <div className="form-group">
              <textarea placeholder="Описание" value={promoForm.description}
                onChange={(e) => setPromoForm({...promoForm, description: e.target.value})} required
                style={{ width: '100%', padding: '12px', border: '2px solid #e8e8e8', borderRadius: '10px', minHeight: '80px' }} />
            </div>
            <div className="form-group">
              <input type="text" placeholder="Условия" value={promoForm.conditions}
                onChange={(e) => setPromoForm({...promoForm, conditions: e.target.value})} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label>Дата начала</label>
                <input type="date" value={promoForm.start_date}
                  onChange={(e) => setPromoForm({...promoForm, start_date: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Дата окончания</label>
                <input type="date" value={promoForm.end_date}
                  onChange={(e) => setPromoForm({...promoForm, end_date: e.target.value})} />
              </div>
            </div>
            <button type="submit">Создать акцию</button>
          </form>

          {promotions.map(promo => (
            <div key={promo.id} className="promotion-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <strong>{promo.title}</strong>
                  <p style={{ color: '#666', fontSize: '14px', marginTop: '5px' }}>{promo.description}</p>
                  <div style={{ fontSize: '12px', color: '#999', marginTop: '5px' }}>
                    {promo.start_date && `С: ${new Date(promo.start_date).toLocaleDateString('ru-RU')}`}
                    {promo.end_date && ` | По: ${new Date(promo.end_date).toLocaleDateString('ru-RU')}`}
                    {!promo.is_active && ' | ❌ Неактивна'}
                  </div>
                </div>
                <button onClick={() => handleDeletePromo(promo.id)}
                  style={{ width: 'auto', padding: '6px 12px', fontSize: '12px', background: '#f44336', marginLeft: '10px' }}>
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Admin;