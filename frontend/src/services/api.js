
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8081/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Existing reconciliation APIs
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
