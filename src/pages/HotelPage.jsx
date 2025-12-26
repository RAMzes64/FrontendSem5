import { useState, useCallback } from "react";
import { useParams } from "react-router";
import { Link } from "react-router-dom";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import Input from "../components/UI/Input";
import { hotelsAPI, roomTypesApi } from "../services/api";
import "./HotelPage.css";

const HotelPage = () => {
  const { hotelId } = useParams();
  const [hotel, setHotel] = useState(null);
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState("main");

  const getCurrentDate = () => {
    const now = new Date();
    return now.toISOString().split("T")[0];
  };

  const getDatePlusDays = (days) => {
    const now = new Date();
    now.setDate(now.getDate() + days);
    return now.toISOString().split("T")[0];
  };

  const [formData, setFormData] = useState({
    hotelId: hotelId,
    checkInDate: getCurrentDate(),
    checkOutDate: getDatePlusDays(3),
  });

  // Функция загрузки данных
  const fetchData = useCallback(async (hotelId, checkInDate, checkOutDate) => {
    try {
      setLoading(true);
      setError(null);

      // Загружаем данные отеля
      const hotelResponse = await hotelsAPI.getById(hotelId);
      console.log(hotelResponse);
      
      setHotel(hotelResponse.data);

      // Загружаем типы комнат
      const roomsResponse = await roomTypesApi.getByHotel({
        hotelId,
        checkInDate,
        checkOutDate,
      });
      setRoomTypes(roomsResponse.data || []);
    } catch (err) {
      console.error("Ошибка загрузки данных:", err);
      setError(
        "Не удалось загрузить данные отеля. Пожалуйста, попробуйте позже."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Загружаем данные при монтировании компонента и при изменении дат
  const handleChange = async (e) => {
    const { name, value } = e.target;

    if (name === "checkOutDate" && value < formData.checkInDate) {
      setError("Дата выезда не может быть раньше даты заезда");
      return;
    }

    const newFormData = {
      ...formData,
      [name]: value,
    };

    setFormData(newFormData);
    setError("");

    // Перезагружаем данные при изменении дат
    await fetchData(hotelId, newFormData.checkInDate, newFormData.checkOutDate);
  };

  // Загружаем начальные данные при монтировании
  const loadInitialData = useCallback(async () => {
    if (hotelId) {
      await fetchData(hotelId, formData.checkInDate, formData.checkOutDate);
    }
  }, [hotelId, fetchData, formData.checkInDate, formData.checkOutDate]);

  // Используем useState для начальной загрузки
  useState(() => {
    loadInitialData();
  });

  if (loading && !hotel) {
    return (
      <>
        <Header />
        <div className="hotel-page">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Загрузка информации об отеле...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error && !hotel) {
    return (
      <>
        <Header />
        <div className="hotel-page">
          <div className="error-container">
            <p className="error-message">{error}</p>
            <button
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Попробовать снова
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (!hotel) {
    return (
      <>
        <Header />
        <div className="hotel-page">
          <div className="no-hotel-container">
            <h2>Отель не найден</h2>
            <p>Запрошенный отель не существует или был удален.</p>
            <button
              className="btn btn-primary"
              onClick={() => window.history.back()}
            >
              Вернуться назад
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  // Получаем все доступные изображения отеля
  const hotelImages = hotel.img ? Object.entries(hotel.img) : [];

  return (
    <>
      <Header />
      <div className="hotel-page">
        <div className="container">
          {/* Заголовок и навигация */}
          <div className="hotel-breadcrumbs">
            <a href="/hotels" className="breadcrumb-link">
              Отели
            </a>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">{hotel.city}</span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">{hotel.name}</span>
          </div>

          {/* Основная информация об отеле */}
          <div className="hotel-header">
            <div className="hotel-title-section">
              <h1 className="hotel-name">{hotel.name}</h1>
              <div className="hotel-location">
                <span className="location-icon">📍</span>
                <span className="location-text">
                  {hotel.city}, {hotel.address}{" "}
                  {hotel.houseNumber && `, ${hotel.houseNumber}`}
                </span>
              </div>
              {hotel.rating !== null && (
                <div className="hotel-rating-large">
                  <span className="rating-star">★</span>
                  <span className="rating-value">
                    {hotel.rating.toFixed(1)}
                  </span>
                  <span className="rating-label">рейтинг</span>
                </div>
              )}
            </div>
          </div>

          {/* Галерея изображений */}
          {hotelImages.length > 0 && (
            <div className="hotel-gallery">
              <div className="gallery-main">
                <img
                  src={hotel.img[selectedImage]}
                  alt={`${hotel.name} - ${selectedImage}`}
                  className="main-image"
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/800x500?text=Hotel+Image";
                  }}
                />
              </div>
              {hotelImages.length > 1 && (
                <div className="gallery-thumbnails">
                  {hotelImages.map(([key, url]) => (
                    <button
                      key={key}
                      className={`thumbnail-btn ${
                        selectedImage === key ? "active" : ""
                      }`}
                      onClick={() => setSelectedImage(key)}
                    >
                      <img
                        src={url}
                        alt={`${hotel.name} - ${key}`}
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/100x75?text=Thumbnail";
                        }}
                      />
                      <span className="thumbnail-label">{key}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Описание отеля */}
          {hotel.description && (
            <div className="hotel-description-section">
              <h2>Об отеле</h2>
              <div className="description-content">
                <p>{hotel.description}</p>
              </div>
            </div>
          )}

          {/* Типы номеров */}
          <div className="room-types-section">
            <div className="section-header">
              <h2>Типы номеров</h2>
              <div className="date-inputs">
                <Input
                  label="Дата Заезда"
                  type="date"
                  name="checkInDate"
                  value={formData.checkInDate}
                  onChange={handleChange}
                  required
                  min={getCurrentDate()}
                />

                <Input
                  label="Дата Выезда"
                  type="date"
                  name="checkOutDate"
                  value={formData.checkOutDate}
                  onChange={handleChange}
                  required
                  min={formData.checkInDate}
                />
              </div>
              <p className="section-subtitle">Доступные варианты размещения</p>
            </div>

            {roomTypes.length > 0 ? (
              <div className="room-types-grid">
                {roomTypes.map((roomType) => (
                  <div key={roomType.id} className="room-type-card">
                    {roomType.img?.main && (
                      <div className="room-image">
                        <img
                          src={roomType.img.main}
                          alt={roomType.name}
                          onError={(e) => {
                            e.target.src =
                              "https://via.placeholder.com/400x250?text=Room+Type";
                          }}
                        />
                      </div>
                    )}
                    <div className="room-info">
                      <div className="room-header">
                        <h3 className="room-name">{roomType.name}</h3>
                        <div className="room-price">
                          <span className="price-amount">
                            {roomType.price?.toLocaleString("ru-RU") || "0"} ₽
                          </span>
                          <span className="price-period">/ за ночь</span>
                        </div>
                      </div>

                      <div className="room-details">
                        <div className="detail-item">
                          <span className="detail-icon">👥</span>
                          <span className="detail-text">
                            До {roomType.amountOfGuests || 0} гостей
                          </span>
                        </div>
                        {roomType.details?.roomSize && (
                          <div className="detail-item">
                            <span className="detail-icon">📏</span>
                            <span className="detail-text">
                              {roomType.details.roomSize} м²
                            </span>
                          </div>
                        )}
                        {roomType.details?.hasAirConditioning && (
                          <div className="detail-item">
                            <span className="detail-icon">❄️</span>
                            <span className="detail-text">Кондиционер</span>
                          </div>
                        )}
                      </div>

                      {roomType.description && (
                        <p className="room-description">
                          {roomType.description}
                        </p>
                      )}

                      <div className="room-actions">
                        <button className="btn btn-primary btn-full">
                          <Link to={`booking/${roomType.id}`}>
                            Забронировать
                          </Link>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-rooms-available">
                <p>На данный момент доступные номера отсутствуют.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default HotelPage;
