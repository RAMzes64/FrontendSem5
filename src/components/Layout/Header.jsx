import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isAuthenticated, removeToken } from '../../services/auth';
import Button from '../UI/Button';

const Header = () => {
  const navigate = useNavigate();
  const authenticated = isAuthenticated();

  const handleLogout = () => {
    removeToken();
    navigate('/login');
  };

  return (
    <header style={{
      backgroundColor: 'var(--primary-color)',
      color: 'white',
      padding: '20px 0',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Link 
          to="/" 
          style={{
            color: 'white',
            textDecoration: 'none',
            fontSize: '24px',
            fontWeight: '600'
          }}
        >
          HotelBooking
        </Link>
        
        <nav>
          {authenticated ? (
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              <Link 
                to="/profile" 
                style={{
                  color: 'white',
                  textDecoration: 'none',
                  marginRight: '20px'
                }}
              >
                Профиль
              </Link>
              <Button
                variant="secondary"
                onClick={handleLogout}
                style={{ 
                  color: 'white',
                  borderColor: 'white'
                }}
              >
                Выйти
              </Button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '15px' }}>
              <Button
                variant="secondary"
                onClick={() => navigate('/login')}
                style={{ 
                  color: 'white',
                  borderColor: 'white'
                }}
              >
                Войти
              </Button>
              <Button
                variant="primary"
                onClick={() => navigate('/register')}
              >
                Зарегистрироваться
              </Button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;