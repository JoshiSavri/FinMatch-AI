
import axios from "axios";

// Use the deployed backend URL in production
// Use localhost during local development
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8081/api";

const api = axios.create({
  baseURL: API_BASE_URL.replace(/\/+$/, ""),
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Reconciliation APIs
export const getSummary = async () => {
  const response = await api.get("/reconciliation/summary");
  return response.data;
};

export const getTransactions = async () => {
  const response = await api.get("/reconciliation/results");
  return response.data;
};

export const getExceptions = async () => {
  const response = await api.get("/reconciliation/exceptions");
  return response.data;
};

// Authentication APIs
export const signupUser = async (userData) => {
  const response = await api.post("/auth/signup", userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await api.put("/auth/profile", profileData);
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

export default api;
