import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import { useState } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import Input from "../components/UI/Input";
import Button from "../components/UI/Button";
import Select from "../components/UI/Select";
import { orderApi } from "../services/api";

const BookingPage = () => {
  const navigate = useNavigate();
  const { hotelId, roomTypeId } = useParams();
  const [formData, setFormData] = useState({
    checkInDate: "",
    checkOutDate: "",
    details: {
      breakfastIncluded: false,
      paymentMethod: "",
      specialRequests: "",
    },
    roomTypeId: Number(roomTypeId),
    hotelId: Number(hotelId),
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name in formData.details) {
      setFormData({
        ...formData,
        details: {
          ...formData.details,
          [name]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
    setError("");
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData({
      ...formData,
      details: {
        ...formData.details,
        [name]: checked,
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      console.log(formData);
      const response = await orderApi.createOrder(formData);
      console.log(1, response);

      if (response.status === 200) {
        console.log(2, response);
        navigate("/hotels/".concat(hotelId));
      }
    } catch (err) {
      setError(err.response?.data?.message || "Комнат нет");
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
        Форма бронирования
      </h2>

      <form onSubmit={handleSubmit}>
        <Input
          label="Дата Заезда"
          type="date"
          name="checkInDate"
          value={formData.checkInDate}
          onChange={handleChange}
          required
        />

        <Input
          label="Дата Выезда"
          type="date"
          name="checkOutDate"
          value={formData.checkOutDate}
          onChange={handleChange}
          required
        />

        <Input
          label="Включить Завтрак"
          type="checkbox"
          name="breakfastIncluded"
          checked={formData.details.breakfastIncluded}
          onChange={handleCheckboxChange}
          required
        />

        <Input
          label="Дополительные пожелания"
          type="text"
          name="specialRequests"
          value={formData.details.specialRequests}
          onChange={handleChange}
          required
        />

        <Select
          label="Способ Оплаты"
          name="paymentMethod"
          value={formData.details.paymentMethod}
          onChange={handleChange}
          required={true}
          options={[
            { value: "SBP", label: "СПБ" },
            { value: "card", label: "Карта" },
            { value: "Bitcoin", label: "Bitcoin" },
            { value: "Cash", label: "Наличные" },
          ]}
          placeholder="Выберите опцию"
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
            {loading ? "Вход..." : "забронировать"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default BookingPage;
