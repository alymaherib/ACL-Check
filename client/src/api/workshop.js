import { http } from "./http";
export const apiProfessorWorkshops = () =>
  http.get("/api/events/workshops/my").then((r) => r.data);
export const apiCreateWorkshop = (payload) =>
  http.post("/api/events/workshops", payload).then((r) => r.data);
