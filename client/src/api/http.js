import axios from "axios";

const baseURL =
  import.meta.env.VITE_SERVER_URL?.replace(/\/$/, "") || "http://localhost:5001";

export const http = axios.create({
  baseURL,
  withCredentials: false
});

// token helpers
export const setToken = (token) => {
  if (token) localStorage.setItem("cc3_token", token);
  else localStorage.removeItem("cc3_token");
};
const getToken = () => localStorage.getItem("cc3_token");

// attach token
http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
