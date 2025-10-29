import { http } from "./http";

export const apiLogin = (email, password) =>
  http.post("/api/auth/login", { email, password }).then((r) => r.data);

export const apiSignup = (payload) =>
  http.post("/api/auth/signup", payload).then((r) => r.data);

export const apiMe = () => http.get("/api/auth/me").then((r) => r.data);

export const apiVerify = (token) =>
  http.get(`/api/auth/verify?token=${encodeURIComponent(token)}`).then((r) => r.data);
