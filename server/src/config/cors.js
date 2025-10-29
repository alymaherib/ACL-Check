/** Simple CORS options builder */
export function buildCorsOptions() {
  const origin = process.env.CORS_ORIGIN || "http://localhost:5173";
  return {
    origin,
    credentials: false, // no cookies (per your request)
    methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  };
}
