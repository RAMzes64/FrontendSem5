import React from 'react';

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: 'var(--primary-color)',
      color: 'white',
      padding: '40px 0',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '40px'
        }}>
          <div>
            <h3 style={{ marginBottom: '20px' }}>HotelBooking</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)' }}>
              Лучший сервис для бронирования отелей по всему миру
            </p>
          </div>
          
          <div>
            <h4 style={{ marginBottom: '20px' }}>Контакты</h4>
            <p style={{ color: 'rgba(255,255,255,0.8)' }}>support@hotelbooking.com</p>
            <p style={{ color: 'rgba(255,255,255,0.8)' }}>8-800-555-35-35</p>
          </div>
        </div>
        
        <div style={{
          marginTop: '40px',
          paddingTop: '20px',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          textAlign: 'center',
          color: 'rgba(255,255,255,0.6)'
        }}>
          © 2024 HotelBooking. Все права защищены.
        </div>
      </div>
    </footer>
  );
};

export default Footer;