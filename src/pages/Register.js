// frontend/src/pages/Register.js
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import '../App.css';

function Register() {
  const navigate = useNavigate();
  const captchaRef = useRef(null);
  
  const [step, setStep] = useState(1);
  const [contact, setContact] = useState('');
  const [code, setCode] = useState('');
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    middle_name: '',
    birth_date: '',
    gender: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [testCode, setTestCode] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!captchaToken) {
      setError('Пожалуйста, подтвердите что вы не робот');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('https://loyalty-cards-backend-production.up.railway.app/api/auth/request-code', { 
        contact,
        captchaToken 
      });
      setSuccess(response.data.message);
      setTestCode(response.data.testCode);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.msg || err.response?.data?.error || 'Ошибка отправки кода');
    } finally {
      setLoading(false);
      captchaRef.current?.resetCaptcha();
      setCaptchaToken('');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('https://loyalty-cards-backend-production.up.railway.app/api/auth/verify-code', {
        contact,
        code,
        ...formData
      });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      setSuccess('Регистрация успешна!');
      
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="container">
      <h1>Регистрация</h1>
      
      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      {step === 1 ? (
        <form onSubmit={handleRequestCode}>
          <div className="form-group">
            <label>Телефон или Email</label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="+79001234567 или user@mail.ru"
              required
            />
          </div>

          <div className="form-group" style={{ display: 'flex', justifyContent: 'center' }}>
            <HCaptcha
              ref={captchaRef}
              sitekey={process.env.REACT_APP_HCAPTCHA_SITE_KEY || "10000000-ffff-ffff-ffff-000000000001"}
              onVerify={(token) => setCaptchaToken(token)}
              theme="light"
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Отправка...' : 'Получить код'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify}>
          {testCode && (
            <div className="success">
              Тестовый код: <strong>{testCode}</strong>
            </div>
          )}
          
          <div className="form-group">
            <label>Код подтверждения</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Введите код из SMS/email"
              required
            />
          </div>

          <div className="form-group">
            <label>Имя</label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              placeholder="Иван"
              required
            />
          </div>

          <div className="form-group">
            <label>Фамилия</label>
            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              placeholder="Иванов"
              required
            />
          </div>

          <div className="form-group">
            <label>Отчество</label>
            <input
              type="text"
              name="middle_name"
              value={formData.middle_name}
              onChange={handleChange}
              placeholder="Иванович (необязательно)"
            />
          </div>

          <div className="form-group">
            <label>Дата рождения</label>
            <input
              type="date"
              name="birth_date"
              value={formData.birth_date}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Пол</label>
            <select name="gender" value={formData.gender} onChange={handleChange}>
              <option value="">Не указан</option>
              <option value="male">Мужской</option>
              <option value="female">Женский</option>
            </select>
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Минимум 6 символов"
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
      )}

      <div className="link" onClick={() => navigate('/login')}>
        Уже есть аккаунт? Войти
      </div>
    </div>
  );
}

export default Register;