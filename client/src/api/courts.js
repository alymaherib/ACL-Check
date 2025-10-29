import { http } from "./http";
// student-only courts (placeholder list so it never crashes)
export const apiCourts = () => http.get("/api/courts").then((r) => r.data);
