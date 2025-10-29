import { http } from "./http";
export const apiGymSchedule = (date) =>
  http.get("/api/gym/schedule", { params: { date } }).then((r) => r.data);
