import React from 'react';
import RegisterForm from '../components/Auth/RegisterForm';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';

const RegisterPage = () => {
  return (
    <>
      <Header />
      <RegisterForm />
      <Footer />
    </>
  );
};

export default RegisterPage;