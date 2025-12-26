import { useState, useEffect } from "react";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import { clientApi, orderApi } from "../services/api";
import "../styles/global.css";
import "../styles/variables.css";

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Состояния для редактирования профиля
  const [editingProfile, setEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    login: "",
    email: "",
  });
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Состояния для модального окна смены пароля
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Сброс формы при изменении профиля
  useEffect(() => {
    if (profile) {
      setEditForm({
        login: profile.login || "",
        email: profile.email || "",
      });
    }
  }, [profile]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await clientApi.getProfile();
      setProfile(response.data);
      setError(null);
    } catch (err) {
      setError("Ошибка при загрузке профиля");
      console.error("Profile loading error:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      setCancellingId(bookingId);
      setMessage({ text: "", type: "" });

      await orderApi.denyOrder(bookingId);

      setMessage({
        text: "Бронь успешно отменена",
        type: "success",
      });

      // Обновляем данные профиля
      await fetchProfile();
    } catch (err) {
      console.error("Cancel booking error:", err);
      setMessage({
        text: "Ошибка при отмене брони",
        type: "error",
      });
    } finally {
      setCancellingId(null);
    }
  };

  const handleEditProfile = () => {
    setEditingProfile(true);
  };

  const handleCancelEdit = () => {
    setEditingProfile(false);
    // Возвращаем значения из профиля
    setEditForm({
      login: profile?.login || "",
      email: profile?.email || "",
    });
  };

  const handleSaveProfile = async () => {
    try {
      setUpdatingProfile(true);
      setMessage({ text: "", type: "" });

      // Подготавливаем данные для отправки
      const updateData = editForm;
      
      // Если ничего не изменилось, просто выходим из режима редактирования
      if (Object.keys(updateData).length === 0) {
        setEditingProfile(false);
        return;
      }

      await clientApi.updateClientData(updateData).then((response) => {
        const token = response.data.token;
        if (token) {
          localStorage.setItem("token", token);
        }
        return setError("Что-то пошло не так");
      });

      const response = await clientApi.getProfile();

      setProfile(response.data);
      setError(null);

      setMessage({
        text: "Профиль успешно обновлен",
        type: "success",
      });

      // Обновляем данные профиля
      await fetchProfile();
      setEditingProfile(false);
    } catch (err) {
      console.error("Update profile error:", err);
      setMessage({
        text: err.response?.data?.message || "Ошибка при обновлении профиля",
        type: "error",
      });
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleOpenPasswordModal = () => {
    setShowPasswordModal(true);
    setPasswordForm({
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setPasswordError("");
  };

  const handleClosePasswordModal = () => {
    setShowPasswordModal(false);
    setPasswordError("");
  };

  const validatePasswordForm = () => {
    if (!passwordForm.oldPassword.trim()) {
      return "Введите текущий пароль";
    }
    if (!passwordForm.newPassword.trim()) {
      return "Введите новый пароль";
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return "Новые пароли не совпадают";
    }
    if (passwordForm.oldPassword === passwordForm.newPassword) {
      return "Новый пароль должен отличаться от старого";
    }
    return "";
  };

  const handleChangePassword = async () => {
    const error = validatePasswordForm();
    if (error) {
      setPasswordError(error);
      return;
    }

    try {
      setUpdatingPassword(true);
      setPasswordError("");

      await clientApi.updatePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });

      setMessage({
        text: "Пароль успешно изменен",
        type: "success",
      });

      handleClosePasswordModal();

      // Сбрасываем форму
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error("Change password error:", err);
      setPasswordError(
        err.response?.data?.message || "Ошибка при изменении пароля"
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      PENDING: "Ожидает подтверждения",
      CONFIRMED: "Подтверждена",
      CANCELLED: "Отменена",
      COMPLETED: "Завершена",
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      PENDING: "var(--accent-color)",
      CONFIRMED: "var(--success-color)",
      CANCELLED: "var(--error-color)",
      COMPLETED: "var(--text-secondary)",
    };
    return colorMap[status] || "var(--text-secondary)";
  };

  if (loading) {
    return (
      <>
        <Header />
        <div
          className="container"
          style={{
            minHeight: "60vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <p>Загрузка профиля...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div
          className="container"
          style={{
            minHeight: "60vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div className="error-message">{error}</div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <div
        className="container"
        style={{ padding: "40px 20px", minHeight: "70vh" }}
      >
        <div style={{ marginBottom: "40px" }}>
          <h1 style={{ marginBottom: "20px" }}>Личный кабинет</h1>

          {message.text && (
            <div
              className={
                message.type === "success" ? "success-message" : "error-message"
              }
              style={{
                padding: "12px",
                borderRadius: "var(--radius)",
                marginBottom: "20px",
                background:
                  message.type === "success"
                    ? "rgba(76, 175, 80, 0.1)"
                    : "rgba(244, 67, 54, 0.1)",
              }}
            >
              {message.text}
            </div>
          )}

          <div
            style={{
              background: "white",
              borderRadius: "var(--radius)",
              padding: "30px",
              boxShadow: "var(--shadow)",
              marginBottom: "30px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <h2 style={{ color: "var(--text-primary)", margin: 0 }}>
                Личная информация
              </h2>
              {!editingProfile && (
                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    className="btn btn-secondary"
                    onClick={handleEditProfile}
                  >
                    Редактировать
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleOpenPasswordModal}
                  >
                    Изменить пароль
                  </button>
                </div>
              )}
            </div>

            {editingProfile ? (
              <div style={{ display: "grid", gap: "20px" }}>
                <div className="form-group">
                  <label className="form-label">Логин</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editForm.login}
                    onChange={(e) =>
                      setEditForm({ ...editForm, login: e.target.value })
                    }
                    placeholder="Введите логин"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                    placeholder="Введите email"
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    className="btn btn-secondary"
                    onClick={handleCancelEdit}
                    disabled={updatingProfile}
                  >
                    Отмена
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleSaveProfile}
                    disabled={updatingProfile}
                  >
                    {updatingProfile ? "Сохранение..." : "Сохранить"}
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: "grid", gap: "15px" }}>
                <div>
                  <span
                    style={{
                      color: "var(--text-secondary)",
                      marginRight: "10px",
                    }}
                  >
                    Логин:
                  </span>
                  <strong>{profile?.login}</strong>
                </div>
                <div>
                  <span
                    style={{
                      color: "var(--text-secondary)",
                      marginRight: "10px",
                    }}
                  >
                    Email:
                  </span>
                  <strong>{profile?.email}</strong>
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              background: "white",
              borderRadius: "var(--radius)",
              padding: "30px",
              boxShadow: "var(--shadow)",
            }}
          >
            <h2 style={{ marginBottom: "30px", color: "var(--text-primary)" }}>
              Мои бронирования
            </h2>

            {profile?.bookings?.length === 0 ? (
              <p
                style={{
                  color: "var(--text-secondary)",
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                У вас пока нет бронирований
              </p>
            ) : (
              <div style={{ display: "grid", gap: "20px" }}>
                {profile?.bookings?.map((booking) => (
                  <div
                    key={booking.id}
                    style={{
                      border: "1px solid var(--border-color)",
                      borderRadius: "var(--radius)",
                      padding: "20px",
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: "10px",
                        right: "10px",
                        padding: "4px 12px",
                        borderRadius: "20px",
                        fontSize: "14px",
                        fontWeight: "500",
                        background: getStatusColor(booking.status),
                        color: "white",
                      }}
                    >
                      {getStatusText(booking.status)}
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(250px, 1fr))",
                        gap: "20px",
                      }}
                    >
                      <div>
                        <h4
                          style={{
                            color: "var(--text-secondary)",
                            marginBottom: "8px",
                          }}
                        >
                          Информация о брони
                        </h4>
                        <p>
                          <strong>ID:</strong> {booking.id}
                        </p>
                        <p>
                          <strong>Дата бронирования:</strong>{" "}
                          {formatDate(booking.orderDate)}
                        </p>
                        <p>
                          <strong>Дата заезда:</strong>{" "}
                          {formatDate(booking.checkInDate)}
                        </p>
                        <p>
                          <strong>Дата выезда:</strong>{" "}
                          {formatDate(booking.checkOutDate)}
                        </p>
                      </div>

                      <div>
                        <h4
                          style={{
                            color: "var(--text-secondary)",
                            marginBottom: "8px",
                          }}
                        >
                          Детали
                        </h4>
                        <p>
                          <strong>Способ оплаты:</strong>{" "}
                          {booking.details.paymentMethod}
                        </p>
                        <p>
                          <strong>Особые пожелания:</strong>{" "}
                          {booking.details.specialRequests || "Не указаны"}
                        </p>
                        <p>
                          <strong>Завтрак включен:</strong>{" "}
                          {booking.details.breakfastIncluded ? "Да" : "Нет"}
                        </p>
                      </div>
                    </div>

                    {booking.status === "PENDING" && (
                      <div
                        style={{
                          marginTop: "20px",
                          display: "flex",
                          justifyContent: "flex-end",
                        }}
                      >
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleCancelBooking(booking.id)}
                          disabled={cancellingId === booking.id}
                          style={{
                            padding: "8px 20px",
                            fontSize: "14px",
                          }}
                        >
                          {cancellingId === booking.id
                            ? "Отмена..."
                            : "Отменить бронь"}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Модальное окно смены пароля */}
      {showPasswordModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: "var(--radius)",
              padding: "30px",
              width: "90%",
              maxWidth: "500px",
              boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)",
            }}
          >
            <h2 style={{ marginBottom: "20px", color: "var(--text-primary)" }}>
              Изменение пароля
            </h2>

            {passwordError && (
              <div className="error-message" style={{ marginBottom: "20px" }}>
                {passwordError}
              </div>
            )}

            <div style={{ display: "grid", gap: "20px" }}>
              <div className="form-group">
                <label className="form-label">Текущий пароль</label>
                <input
                  type="password"
                  className="form-input"
                  value={passwordForm.oldPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      oldPassword: e.target.value,
                    })
                  }
                  placeholder="Введите текущий пароль"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Новый пароль</label>
                <input
                  type="password"
                  className="form-input"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value,
                    })
                  }
                  placeholder="Введите новый пароль"
                />
                <small
                  style={{ color: "var(--text-secondary)", fontSize: "14px" }}
                >
                  Минимум 6 символов
                </small>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Подтверждение нового пароля
                </label>
                <input
                  type="password"
                  className="form-input"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder="Повторите новый пароль"
                />
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                justifyContent: "flex-end",
                marginTop: "30px",
              }}
            >
              <button
                className="btn btn-secondary"
                onClick={handleClosePasswordModal}
                disabled={updatingPassword}
              >
                Отмена
              </button>
              <button
                className="btn btn-primary"
                onClick={handleChangePassword}
                disabled={updatingPassword}
              >
                {updatingPassword ? "Сохранение..." : "Изменить пароль"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default ProfilePage;
