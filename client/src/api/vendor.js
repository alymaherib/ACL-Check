import http from "./http";

/** POST /api/vendor/request */
export async function createPlatformRequest(payload) {
  try {
    const { data } = await http.post("/vendor/request", payload);
    return data;
  } catch (err) {
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      "Route not found: POST /api/vendor/request";
    throw new Error(msg);
  }
}

/** GET /api/vendor/requests/mine */
export async function getMyRequests() {
  try {
    const { data } = await http.get("/vendor/requests/mine");
    return data?.items || [];
  } catch (err) {
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      "Route not found: GET /api/vendor/requests/mine";
    throw new Error(msg);
  }
}

/** GET /api/vendor/events/mine (optional) */
export async function getMyEvents() {
  try {
    const { data } = await http.get("/vendor/events/mine");
    return data?.items || [];
  } catch (err) {
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      "Route not found: GET /api/vendor/events/mine";
    throw new Error(msg);
  }
}
