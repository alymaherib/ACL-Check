import { http } from "./http";
export const apiMyRegistrations = () =>
  http.get("/api/registrations/my").then((r) => r.data);
