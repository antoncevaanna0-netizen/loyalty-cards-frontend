// frontend/src/pages/Landing.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSmartphone, FiGift, FiShield, FiTrendingUp } from 'react-icons/fi';
import '../App.css';

function Landing() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FiSmartphone size={40} />,
      title: 'Всегда с собой',
      description: 'Добавьте карту в Apple Wallet или Google Wallet и используйте с телефона'
    },
    {
      icon: <FiGift size={40} />,
      title: 'Копите бонусы',
      description: 'Получайте баллы за каждую покупку и обменивайте их на скидки'
    },
    {
      icon: <FiShield size={40} />,
      title: 'Безопасно',
      description: 'Ваши данные защищены, а карту невозможно потерять или забыть'
    },
    {
      icon: <FiTrendingUp size={40} />,
      title: 'Выгодные акции',
      description: 'Получайте персональные предложения и участвуйте в специальных акциях'
    }
  ];

  return (
    <div className="landing">
      {/* Шапка */}
      <motion.header 
        className="landing-header"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 100 }}
      >
        <div className="landing-logo">
          💳 Loyalty Cards
        </div>
        <nav className="landing-nav">
          <a href="#features">Возможности</a>
          <button onClick={() => navigate('/login')}>Войти</button>
          <button className="primary" onClick={() => navigate('/register')}>Регистрация</button>
        </nav>
      </motion.header>

      {/* Главный блок */}
      <section className="landing-hero">
        <motion.div 
          className="landing-hero-text"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1>Цифровые карты лояльности в вашем телефоне</h1>
          <p>
            Забудьте о пластиковых картах. Храните все карты лояльности в смартфоне,
            копите бонусы и пользуйтесь эксклюзивными акциями.
          </p>
          <button 
            onClick={() => navigate('/register')}
            style={{ width: 'auto', padding: '16px 32px', fontSize: '18px', fontWeight: 700 }}
          >
            Получить карту бесплатно
          </button>
        </motion.div>

        <motion.div 
          className="landing-hero-image"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="landing-phone">
            <div className="landing-phone-screen">
              <p style={{ color: '#888', marginBottom: '10px' }}>Карта лояльности</p>
              <div style={{ 
                width: 100, height: 100, 
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                borderRadius: 15,
                margin: '10px auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: 40
              }}>
                💳
              </div>
              <p className="card-number">LC-7883-7576</p>
              <p className="card-balance">100 бонусов</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Возможности */}
      <section id="features" style={{ background: 'white', padding: '60px 0', color: '#333' }}>
        <motion.h2 
          style={{ textAlign: 'center', marginBottom: 40, fontSize: 32, fontWeight: 700 }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Почему это удобно
        </motion.h2>
        <div className="landing-features">
          {features.map((feature, index) => (
            <motion.div 
              key={index}
              className="feature-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
            >
              <div className="feature-icon" style={{ color: '#667eea' }}>
                {feature.icon}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Футер */}
      <footer style={{ background: '#333', color: 'white', textAlign: 'center', padding: '30px' }}>
        <p>© 2026 Loyalty Cards. Все права защищены.</p>
      </footer>
    </div>
  );
}

export default Landing;