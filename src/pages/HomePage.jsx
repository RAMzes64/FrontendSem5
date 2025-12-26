import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { hotelsAPI } from "../services/api";
import { isAuthenticated } from "../services/auth";
import Button from "../components/UI/Button";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";

const HomePage = () => {
  const [hotels, setHotels] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const authenticated = isAuthenticated();

  useEffect(() => {
    fetchHotels();
    fetchCities();
  }, []);

  const fetchHotels = async () => {
    try {
      const response = await hotelsAPI.getAll();
      setHotels(response.data.slice(0, 3)); // Показываем только 3 отеля на главной
    } catch (error) {
      console.error("Ошибка при загрузке отелей:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCities = async () => {
    try {
      const response = await hotelsAPI.getCities();
      setCities(response.data);
    } catch (error) {
      console.error("Ошибка при загрузке городов:", error);
    }
  };

  return (
    <>
      <Header />

      <main>
        {/* Hero Section */}
        <section
          style={{
            backgroundColor: "var(--primary-color)",
            color: "white",
            padding: "100px 0",
            textAlign: "center",
          }}
        >
          <div className="container">
            <h1
              style={{
                fontSize: "48px",
                marginBottom: "20px",
                color: "white",
              }}
            >
              Найдите идеальный отель для отдыха
            </h1>
            <p
              style={{
                fontSize: "20px",
                marginBottom: "40px",
                opacity: 0.9,
              }}
            >
              Бронируйте лучшие отели по всему миру с гарантией лучшей цены
            </p>
            {authenticated ? (
              <Link to="/hotels">
                <Button
                  variant="secondary"
                  style={{
                    fontSize: "18px",
                    padding: "15px 40px",
                  }}
                >
                  Найти отель
                </Button>
              </Link>
            ) : (
              <Link to="/register">
                <Button
                  variant="secondary"
                  style={{
                    fontSize: "18px",
                    padding: "15px 40px",
                  }}
                >
                  Начать бронирование
                </Button>
              </Link>
            )}
          </div>
        </section>

        {/* Popular Hotels Section */}
        <section style={{ padding: "80px 0" }}>
          <div className="container">
            <h2
              style={{
                textAlign: "center",
                marginBottom: "50px",
                fontSize: "36px",
              }}
            >
              Популярные отели
            </h2>

            {loading ? (
              <div style={{ textAlign: "center" }}>Загрузка...</div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                  gap: "30px",
                }}
              >
                {hotels.map((hotel) => (
                  <div
                    key={hotel.id}
                    style={{
                      backgroundColor: "white",
                      borderRadius: "var(--radius)",
                      overflow: "hidden",
                      boxShadow: "var(--shadow)",
                      transition: "transform 0.3s ease",
                    }}
                  >
                    <div
                      style={{
                        height: "200px",
                        backgroundColor: "#f5f5f5",
                        backgroundImage: hotel.img
                          ? `url(${Object.values(hotel.img)[0]})`
                          : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    />
                    <div style={{ padding: "20px" }}>
                      <h3 style={{ marginBottom: "10px" }}>{hotel.name}</h3>
                      <p
                        style={{
                          color: "var(--text-secondary)",
                          marginBottom: "10px",
                        }}
                      >
                        {hotel.city}, {hotel.address}
                      </p>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginTop: "20px",
                        }}
                      >
                        <span
                          style={{
                            color: "var(--accent-color)",
                            fontWeight: "600",
                            fontSize: "18px",
                          }}
                        >
                          ★ {hotel.rating || "Нет оценок"}
                        </span>
                        {console.log(hotel)}
                        <Link to={`/hotels/${hotel.id}`}>
                          <Button variant="primary">Подробнее</Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Cities Section */}
        {cities.length > 0 && (
          <section
            style={{
              padding: "80px 0",
              backgroundColor: "#f9f9f9",
            }}
          >
            <div className="container">
              <h2
                style={{
                  textAlign: "center",
                  marginBottom: "50px",
                  fontSize: "36px",
                }}
              >
                Популярные направления
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "20px",
                }}
              >
                {cities.slice(0, 6).map((city, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: "white",
                      padding: "30px",
                      borderRadius: "var(--radius)",
                      textAlign: "center",
                      boxShadow: "var(--shadow)",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                    }}
                  >
                    <h3 style={{ color: "var(--accent-color)" }}>{city}</h3>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
};

export default HomePage;
