import { http } from "./http";
export const apiAllEvents = () => http.get("/api/events").then((r) => r.data);
