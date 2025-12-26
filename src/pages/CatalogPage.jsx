import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { hotelsAPI } from "../services/api.js";
import Header from "../components/Layout/Header.jsx";
import Footer from "../components/Layout/Footer.jsx";
import "./CatalogPage.css";

const CatalogPage = () => {
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Фильтры
  const [selectedCity, setSelectedCity] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name"); // name, rating

  // Загрузка данных
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Загружаем города
      const citiesResponse = await hotelsAPI.getCities();
      setCities(citiesResponse.data || []);

      // Загружаем все отели
      const hotelsResponse = await hotelsAPI.getAll();
      setHotels(hotelsResponse.data || []);
      setFilteredHotels(hotelsResponse.data || []);
    } catch (err) {
      console.error("Ошибка загрузки данных:", err);
      setError("Не удалось загрузить данные. Пожалуйста, попробуйте позже.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Применение фильтров
  const applyFilters = useCallback(() => {
    let result = [...hotels];

    // Фильтр по городу
    if (selectedCity) {
      result = result.filter((hotel) =>
        hotel.city?.toLowerCase().includes(selectedCity.toLowerCase())
      );
    }

    // Фильтр по рейтингу
    if (minRating > 0) {
      result = result.filter((hotel) => hotel.rating >= minRating);
    }

    // Поиск по названию
    if (searchQuery) {
      result = result.filter(
        (hotel) =>
          hotel.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          hotel.address?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Сортировка
    result.sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating;
        case "name":
          return a.name?.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredHotels(result);
  }, [hotels, selectedCity, minRating, searchQuery, sortBy]);

  // Загрузка отелей по городу
  const loadHotelsByCity = async (city) => {
    try {
      setLoading(true);
      const response = await hotelsAPI.getByCity(city);
      setHotels(response.data || []);
      setFilteredHotels(response.data || []);
    } catch (err) {
      console.error("Ошибка загрузки отелей по городу:", err);
      setError("Не удалось загрузить отели для выбранного города.");
    } finally {
      setLoading(false);
    }
  };

  // Обработчик выбора города
  const handleCitySelect = (city) => {
    setSelectedCity(city);
    if (city) {
      loadHotelsByCity(city);
    } else {
      loadData(); // Если город не выбран, показываем все отели
    }
  };

  // Обработчик сброса фильтров
  const handleResetFilters = () => {
    setSelectedCity("");
    setMinRating(0);
    setSearchQuery("");
    setSortBy("name");
    loadData();
  };

  // Загрузка при монтировании
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Применение фильтров при их изменении
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  if (loading) {
    return (
      <>
        <Header />
        <div className="hotels-page">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Загрузка отелей...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="hotels-page">
          <div className="error-container">
            <p className="error-message">{error}</p>
            <button className="btn btn-primary" onClick={loadData}>
              Попробовать снова
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="hotels-page">
        <div className="container">
          <div className="page-header">
            <h1>Поиск отелей</h1>
            <p className="page-subtitle">
              Найдите идеальный отель для вашего отдыха
            </p>
          </div>

          {/* Панель фильтров */}
          <div className="filters-panel">
            <div className="filters-grid">
              {/* Поиск по названию/адресу */}
              <div className="form-group">
                <label className="form-label">Поиск отеля</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Название отеля или адрес"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Выбор города */}
              <div className="form-group">
                <label className="form-label">Город</label>
                <select
                  className="form-input"
                  value={selectedCity}
                  onChange={(e) => handleCitySelect(e.target.value)}
                >
                  <option value="">Все города</option>
                  {cities.map((city, index) => (
                    <option key={index} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Фильтр по рейтингу */}
              <div className="form-group">
                <label className="form-label">
                  Минимальный рейтинг: {minRating.toFixed(1)}
                </label>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="0.5"
                  value={minRating}
                  onChange={(e) => setMinRating(parseFloat(e.target.value))}
                  className="rating-slider"
                />
                <div className="rating-labels">
                  <span>0</span>
                  <span>5</span>
                </div>
              </div>

              {/* Сортировка */}
              <div className="form-group">
                <label className="form-label">Сортировка</label>
                <select
                  className="form-input"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="name">По названию (А-Я)</option>
                  <option value="rating">По рейтингу (высокий → низкий)</option>
                </select>
              </div>

              {/* Кнопка сброса */}
              <div className="form-group">
                <label className="form-label" style={{ visibility: "hidden" }}>
                  Сброс
                </label>
                <button
                  className="btn btn-secondary btn-full"
                  onClick={handleResetFilters}
                >
                  Сбросить фильтры
                </button>
              </div>
            </div>
          </div>

          {/* Результаты поиска */}
          <div className="search-results">
            <div className="results-header">
              <h2>
                Найдено отелей:{" "}
                <span className="count">{filteredHotels.length}</span>
              </h2>
              {selectedCity && (
                <p className="selected-city">
                  Показываем отели в городе: <strong>{selectedCity}</strong>
                </p>
              )}
            </div>

            {filteredHotels.length === 0 ? (
              <div className="no-results">
                <h3>Отелей не найдено</h3>
                <p>
                  Попробуйте изменить параметры поиска или выбрать другой город
                </p>
              </div>
            ) : (
              <div className="hotels-grid">
                {filteredHotels.map((hotel) => (
                  <div key={hotel.id} className="hotel-card">
                    {console.log(Object.values(hotel.img)[0])}
                    <div className="hotel-image">
                      <img
                        src={Object.values(hotel.img)[0]}
                        alt={hotel.name}
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/300x200?text=Hotel";
                        }}
                      />
                    </div>
                    <div className="hotel-info">
                      <div className="hotel-header">
                        <h3 className="hotel-name">{hotel.name}</h3>
                        <div className="hotel-rating">
                          <span className="rating-star">★</span>
                          <span className="rating-value">
                            {hotel.rating?.toFixed(1) || "Н/Д"}
                          </span>
                        </div>
                      </div>
                      <div className="hotel-location">
                        <span className="location-city">{hotel.city}</span>
                        <span className="location-address">
                          {hotel.address}{" "}
                          {hotel.houseNumber && `, д. ${hotel.houseNumber}`}
                        </span>
                      </div>
                      <div className="hotel-actions">
                        <button className="btn btn-primary btn-full">
                          <Link to={"/hotels/".concat(hotel.id)}>
                            Подробнее
                          </Link>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default CatalogPage;
