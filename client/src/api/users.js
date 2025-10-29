import { http } from "./http";
export const apiListUsers = (q = "") =>
  http.get("/api/admin/users", { params: { q } }).then((r) => r.data);
export const apiCreateOperator = (payload) =>
  http.post("/api/admin/create-operator", payload).then((r) => r.data);
