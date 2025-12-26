import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../UI/Input';
import Button from '../UI/Button';
import { authAPI } from '../../services/api';
import { saveToken } from '../../services/auth';

const RegisterForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    login: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authAPI.register(formData);
      if (response.data.token) {
        saveToken(response.data.token);
        setSuccess('Регистрация успешна! Перенаправление...');
        setTimeout(() => {
          navigate('/');
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: '400px',
      margin: '40px auto',
      padding: '40px',
      backgroundColor: 'white',
      borderRadius: 'var(--radius)',
      boxShadow: 'var(--shadow)'
    }}>
      <h2 style={{ 
        marginBottom: '30px', 
        textAlign: 'center',
        color: 'var(--primary-color)'
      }}>
        Регистрация
      </h2>
      
      <form onSubmit={handleSubmit}>
        <Input
          label="Логин"
          name="login"
          value={formData.login}
          onChange={handleChange}
          placeholder="Введите логин"
          required
        />
        
        <Input
          label="Email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="example@mail.com"
          required
        />
        
        <Input
          label="Пароль"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Минимум 6 символов"
          required
        />
        
        {error && (
          <div style={{
            color: 'var(--error-color)',
            marginBottom: '20px',
            padding: '10px',
            backgroundColor: '#ffebee',
            borderRadius: 'var(--radius)',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}
        
        {success && (
          <div style={{
            color: 'var(--success-color)',
            marginBottom: '20px',
            padding: '10px',
            backgroundColor: '#e8f5e9',
            borderRadius: 'var(--radius)',
            textAlign: 'center'
          }}>
            {success}
          </div>
        )}
        
        {/* Изменяем контейнер кнопки для центрирования */}
        <div style={{ 
          textAlign: 'center',
          marginTop: '30px',
          marginBottom: '20px'
        }}>
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            style={{ 
              minWidth: '220px',
              padding: '14px 30px',
              fontSize: '16px'
            }}
            className="btn-center"
          >
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </Button>
        </div>
        
        <div style={{ 
          textAlign: 'center',
          paddingTop: '20px',
          borderTop: '1px solid var(--border-color)'
        }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            Уже есть аккаунт?{' '}
          </span>
          <Link 
            to="/login" 
            style={{
              color: 'var(--accent-color)',
              textDecoration: 'none',
              fontWeight: '600'
            }}
          >
            Войти
          </Link>
        </div>
      </form>
    </div>
  );
};

export default RegisterForm;