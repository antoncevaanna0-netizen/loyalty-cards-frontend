// frontend/src/pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';

function Dashboard() {
  const navigate = useNavigate();
  const [card, setCard] = useState(null);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('card');
  const [walletMessage, setWalletMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = JSON.parse(localStorage.getItem('user'));

    if (!token) {
      navigate('/login');
      return;
    }

    setUser(userData);
    fetchCard(token);
    fetchPromotions(token);
  }, [navigate]);

  const fetchCard = async (token) => {
    try {
      const response = await axios.get('https://loyalty-cards-backend-production.up.railway.app/api/cards/my-card', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCard(response.data.card);
    } catch (err) {
      if (err.response?.status !== 404) {
        setError('Ошибка загрузки карты');
      }
    }
  };

  const fetchPromotions = async (token) => {
    try {
      const response = await axios.get('https://loyalty-cards-backend-production.up.railway.app/api/promotions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPromotions(response.data.promotions);
    } catch (err) {
      console.error('Ошибка загрузки акций:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCard = async () => {
    const token = localStorage.getItem('token');
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('https://loyalty-cards-backend-production.up.railway.app/api/cards/create', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCard(response.data.card);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка создания карты');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const addToAppleWallet = async () => {
    const token = localStorage.getItem('token');
    setWalletMessage('Создаём pass для Apple Wallet...');
    
    try {
      const response = await axios.get('https://loyalty-cards-backend-production.up.railway.app/api/cards/apple-wallet', {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'loyalty-card.pkpass');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      setWalletMessage('✅ Pass загружен! Откройте его на iPhone для добавления в Wallet.');
    } catch (err) {
      console.error('Ошибка Apple Wallet:', err);
      setWalletMessage('❌ Ошибка создания pass. Попробуйте позже.');
    }
    
    setTimeout(() => setWalletMessage(''), 5000);
  };

  const addToGoogleWallet = async () => {
    const token = localStorage.getItem('token');
    setWalletMessage('Открываем Google Wallet...');
    
    try {
      const response = await axios.get('https://loyalty-cards-backend-production.up.railway.app/api/cards/google-wallet', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      window.open(response.data.link, '_blank');
      setWalletMessage('✅ Ссылка открыта в новой вкладке');
    } catch (err) {
      console.error('Ошибка Google Wallet:', err);
      setWalletMessage('❌ Ошибка. Попробуйте позже.');
    }
    
    setTimeout(() => setWalletMessage(''), 5000);
  };

  if (loading) {
    return (
      <div className="container">
        <h1>Загрузка...</h1>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '550px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0 }}>Личный кабинет</h1>
        <button onClick={handleLogout} style={{ width: 'auto', padding: '8px 16px', fontSize: '14px' }}>
          Выйти
        </button>
      </div>

      {user && (
        <div style={{ textAlign: 'center', marginBottom: '15px' }}>
          <p>Добро пожаловать, <strong>{user.first_name} {user.last_name}</strong>!</p>
        </div>
      )}

      {error && <div className="error">{error}</div>}

      {/* Табы */}
      <div style={{ display: 'flex', marginBottom: '20px', borderBottom: '2px solid #e0e0e0' }}>
        <button 
          onClick={() => setActiveTab('card')}
          style={{
            flex: 1,
            padding: '12px',
            border: 'none',
            background: activeTab === 'card' ? '#667eea' : 'transparent',
            color: activeTab === 'card' ? 'white' : '#667eea',
            borderRadius: '8px 8px 0 0',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px'
          }}
        >
          💳 Моя карта
        </button>
        <button 
          onClick={() => setActiveTab('promotions')}
          style={{
            flex: 1,
            padding: '12px',
            border: 'none',
            background: activeTab === 'promotions' ? '#667eea' : 'transparent',
            color: activeTab === 'promotions' ? 'white' : '#667eea',
            borderRadius: '8px 8px 0 0',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px'
          }}
        >
          🎁 Акции ({promotions.length})
        </button>
      </div>

      {/* Контент табов */}
      {activeTab === 'card' && (
        card ? (
          <div style={{ textAlign: 'center', border: '2px solid #667eea', borderRadius: '15px', padding: '20px', background: '#f8f9ff' }}>
            <h2>Ваша карта</h2>
            <div style={{ fontSize: '22px', fontWeight: 'bold', letterSpacing: '2px', margin: '15px 0', fontFamily: 'monospace' }}>
              {card.card_number}
            </div>
            <div style={{ fontSize: '28px', color: '#4CAF50', fontWeight: 'bold', margin: '10px 0' }}>
              {card.balance} бонусов
            </div>
            {card.qr_code && (
              <img 
                src={card.qr_code} 
                alt="QR-код" 
                style={{ width: '180px', height: '180px', border: '1px solid #ddd', padding: '10px', borderRadius: '10px', background: 'white' }}
              />
            )}

            {/* Кнопки кошельков */}
            <div style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button 
                onClick={addToAppleWallet}
                style={{ 
                  background: '#000', 
                  color: 'white',
                  width: 'auto',
                  padding: '12px 20px',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span style={{ fontSize: '20px' }}></span> Apple Wallet
              </button>
              
              <button 
                onClick={addToGoogleWallet}
                style={{ 
                  background: '#4285F4',
                  color: 'white',
                  width: 'auto',
                  padding: '12px 20px',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span style={{ fontSize: '20px' }}>▶</span> Google Wallet
              </button>
            </div>

            {walletMessage && (
              <div className={walletMessage.includes('✅') ? 'success' : 'error'} style={{ marginTop: '10px' }}>
                {walletMessage}
              </div>
            )}

            <p style={{ color: '#888', fontSize: '12px', marginTop: '10px' }}>
              Создана: {new Date(card.created_at).toLocaleDateString('ru-RU')}
            </p>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '30px 0' }}>
            <p style={{ fontSize: '18px', marginBottom: '20px', color: '#666' }}>У вас ещё нет карты лояльности</p>
            <button onClick={handleCreateCard} style={{ fontSize: '16px', padding: '15px 30px' }}>
              🛒 Получить карту
            </button>
          </div>
        )
      )}

      {activeTab === 'promotions' && (
        promotions.length > 0 ? (
          <div>
            {promotions.map((promo) => (
              <div 
                key={promo.id} 
                style={{
                  border: '1px solid #e0e0e0',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '15px',
                  background: 'white',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
                }}
              >
                <h3 style={{ color: '#333', marginBottom: '10px' }}>{promo.title}</h3>
                <p style={{ color: '#666', marginBottom: '10px', lineHeight: '1.5' }}>{promo.description}</p>
                {promo.conditions && (
                  <div style={{ 
                    background: '#fff3e0', 
                    padding: '10px', 
                    borderRadius: '8px', 
                    fontSize: '13px',
                    color: '#e65100',
                    marginBottom: '10px'
                  }}>
                    📋 Условия: {promo.conditions}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#999' }}>
                  <span>С: {new Date(promo.start_date).toLocaleDateString('ru-RU')}</span>
                  <span>По: {new Date(promo.end_date).toLocaleDateString('ru-RU')}</span>
                </div>
                {new Date(promo.end_date) < new Date() && (
                  <div style={{ 
                    marginTop: '10px', 
                    background: '#ffebee', 
                    color: '#c62828', 
                    padding: '5px', 
                    borderRadius: '5px', 
                    textAlign: 'center',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    ⚠️ Акция завершена
                  </div>
                )}
                {new Date(promo.end_date) >= new Date() && new Date(promo.end_date) - new Date() < 7 * 24 * 60 * 60 * 1000 && (
                  <div style={{ 
                    marginTop: '10px', 
                    background: '#fff8e1', 
                    color: '#f57f17', 
                    padding: '5px', 
                    borderRadius: '5px', 
                    textAlign: 'center',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    ⏰ Скоро заканчивается!
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '30px 0', color: '#999' }}>
            <p style={{ fontSize: '18px' }}>Акций пока нет</p>
            <p>Загляните позже!</p>
          </div>
        )
      )}
    </div>
  );
}

export default Dashboard;