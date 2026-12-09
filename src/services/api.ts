// src/service/api.js
import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:8000/api"
    : "https://finance-backend.up.railway.app/api");

export const backendUrl = apiBaseUrl.replace(/\/api\/?$/, "").replace(/\/$/, "");

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

// Optional: add interceptors for auth
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken"); // ama cookie
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
