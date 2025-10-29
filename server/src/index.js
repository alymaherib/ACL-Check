// server/src/index.js
import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";

import { connectDB } from "./config/db.js";
import { buildCorsOptions } from "./config/cors.js";
import mountRoutes from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/error.js";
import adminRoutes from "./routes/adminRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import gymRoutes from "./routes/gymRoutes.js";
import eventsRoutes from "./routes/eventsRoutes.js";

/* ---------- Helpers ---------- */
function banner() {
  const {
    PORT,
    NODE_ENV,
    MONGO_URI,
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    CORS_ORIGIN,
    JWT_SECRET,
  } = process.env;

  const maskedJwt = JWT_SECRET ? "configured ✅" : "missing ❌";
  const mongoCfg = MONGO_URI ? "configured ✅" : "missing ❌";
  const smtpLine =
    SMTP_HOST && SMTP_PORT
      ? `${SMTP_HOST}:${SMTP_PORT} (${SMTP_USER || "no-auth"})`
      : "console mode";

  const pad = "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━";
  console.log("\n🟣 CampusConnect3 Server");
  console.log(pad);
  console.log(`🌐 PORT: ${PORT || 5001}`);
  console.log(`🗄️  Mongo: ${mongoCfg}`);
  console.log(`✉️  Email: ${smtpLine}`);
  console.log(`🔐 JWT: ${maskedJwt}`);
  console.log(`CORS: ${CORS_ORIGIN || "http://localhost:5173"}`);
  console.log(pad + "\n");
}

async function verifySMTPTransport() {
  const {
    FORCE_SMTP,
    DEV_EMAIL_MODE,
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS,
    SMTP_IGNORE_TLS_ERRORS,
  } = process.env;

  const forceSmtp = String(FORCE_SMTP || "").toLowerCase() === "true";
  const devConsole = String(DEV_EMAIL_MODE || "").toLowerCase() === "console";

  // In console mode (and not forced SMTP), just log readiness.
  if (!forceSmtp && devConsole) {
    console.log("✅ Email dev mode: console (no real SMTP connection needed)");
    return;
  }

  if (!SMTP_HOST || !SMTP_PORT) {
    console.log("⚠️  SMTP not fully configured; emails will be logged to console.");
    return;
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: String(SMTP_SECURE || "false").toLowerCase() === "true",
    auth: SMTP_USER && SMTP_PASS ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    tls: String(SMTP_IGNORE_TLS_ERRORS || "false").toLowerCase() === "true"
      ? { rejectUnauthorized: false }
      : undefined,
  });

  try {
    await transporter.verify();
    console.log("✅ SMTP transport ready");
  } catch (err) {
    console.log("⚠️  SMTP verify failed — falling back to console mode:", err.message);
  }
}

/* ---------- Bootstrap ---------- */
const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(cors(buildCorsOptions()));

// Basic healthcheck
app.get("/health", (req, res) =>
  res.json({ ok: true, service: "CampusConnect3", time: new Date().toISOString() })
);

// Mount all /api/* routes
app.use("/api/admin", adminRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/gym", gymRoutes);
app.use("/api/events", eventsRoutes);
mountRoutes(app);

// 404 + error handler
app.use(notFound);
app.use(errorHandler);



// Start
const PORT = Number(process.env.PORT || 5001);

try {
  banner();
  await connectDB();
  await verifySMTPTransport();

  app.listen(PORT, () => {
    console.log(
      `🚀 Server up at http://localhost:${PORT} (mode: ${process.env.NODE_ENV || "development"})`
    );
  });
} catch (err) {
  console.error("❌ Failed to start server:", err);
  process.exit(1);
}

/* ---------- Graceful shutdown ---------- */
process.on("unhandledRejection", (err) => {
  console.error("🧨 UnhandledRejection:", err);
});
process.on("uncaughtException", (err) => {
  console.error("🧨 UncaughtException:", err);
});
