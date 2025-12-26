import axios from "axios";

const API_URL = "/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Интерцептор для добавления токена
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/authenticate", data),
};

export const hotelsAPI = {
  getAll: () => api.get("/hotels/getAll"),
  getById: (id) => api.get(`/hotels/${id}/get`),
  getByCity: (city) => api.get(`/hotels/${city}/getByCity`),
  getCities: () => api.get("/hotels/getCities"),
};

export const roomTypesApi = {
  getAll: () => api.get("/roomType/getAll"),
  getByHotel: (data) => api.post("/roomType/getAvailable", data),
};

export const orderApi = {
  createOrder: (data) => api.post("/orders/add", data),
  denyOrder: (id) => api.post(`/orders/${id}/updateStatus/CANCELLED`),
};

export const clientApi = {
  getProfile: () => api.get("/client/get"),
  updatePassword: (data) => api.post("/client/updatePassword", data),
  updateClientData: (data) => api.post("/client/update", data),
};

export default api;
