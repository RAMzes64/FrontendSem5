import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Input from "../UI/Input";
import Button from "../UI/Button";
import { authAPI } from "../../services/api";
import { saveToken } from "../../services/auth";

const LoginForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    login: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await authAPI.login(formData);
      if (response.data.token) {
        saveToken(response.data.token);
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Ошибка авторизации");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "400px",
        margin: "40px auto",
        padding: "40px",
        backgroundColor: "white",
        borderRadius: "var(--radius)",
        boxShadow: "var(--shadow)",
      }}
    >
      <h2
        style={{
          marginBottom: "30px",
          textAlign: "center",
          color: "var(--primary-color)",
        }}
      >
        Вход в систему
      </h2>

      <form onSubmit={handleSubmit}>
        <Input
          label="Логин"
          name="login"
          value={formData.login}
          onChange={handleChange}
          required
        />

        <Input
          label="Пароль"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        {error && (
          <div
            style={{
              color: "var(--error-color)",
              marginBottom: "20px",
              padding: "10px",
              backgroundColor: "#ffebee",
              borderRadius: "var(--radius)",
              textAlign: "center",
            }}
          >
            {error}
          </div>
        )}

        {/* Изменяем контейнер кнопки для центрирования */}
        <div
          style={{
            textAlign: "center",
            marginTop: "30px",
            marginBottom: "20px",
          }}
        >
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            style={{
              minWidth: "200px",
              padding: "14px 30px",
            }}
            className="btn-center"
          >
            {loading ? "Вход..." : "Войти"}
          </Button>
        </div>

        <div
          style={{
            textAlign: "center",
            paddingTop: "20px",
            borderTop: "1px solid var(--border-color)",
          }}
        >
          <span style={{ color: "var(--text-secondary)" }}>Нет аккаунта? </span>
          <Link
            to="/register"
            style={{
              color: "var(--accent-color)",
              textDecoration: "none",
              fontWeight: "600",
            }}
          >
            Зарегистрироваться
          </Link>
        </div>
      </form>
    </div>
  );
};

export default LoginForm;
