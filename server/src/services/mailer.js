import nodemailer from "nodemailer";

let transport; // lazy init

function buildTransport() {
  const {
    FORCE_SMTP,
    DEV_EMAIL_MODE,
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS,
    SMTP_IGNORE_TLS_ERRORS,
    FROM_EMAIL,
  } = process.env;

  const forceSmtp = String(FORCE_SMTP || "").toLowerCase() === "true";
  const devConsole = String(DEV_EMAIL_MODE || "").toLowerCase() === "console";

  if (!forceSmtp && devConsole) {
    // console mode
    return null;
  }

  const opts = {
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: String(SMTP_SECURE || "false").toLowerCase() === "true",
    auth: SMTP_USER && SMTP_PASS ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    tls: {},
  };
  if (String(SMTP_IGNORE_TLS_ERRORS || "").toLowerCase() === "true") {
    opts.tls = { rejectUnauthorized: false };
  }
  return nodemailer.createTransport(opts);
}

/** Send email (console fallback in dev) */
export async function sendEmail({ to, subject, html, text }) {
  const from = process.env.FROM_EMAIL || "CampusConnect <no-reply@localhost>";
  if (!transport) transport = buildTransport();

  const payload = { from, to, subject, html, text };

  // console mode or missing SMTP -> log only
  if (!transport) {
    console.log("✉️  [DEV EMAIL] would send:", {
      to,
      subject,
      from,
      preview: (html || text || "").slice(0, 240) + "...",
    });
    return { ok: true, dev: true };
  }

  const info = await transport.sendMail(payload);
  console.log(`✉️  [SMTP] ${subject} -> ${to} (messageId=${info.messageId})`);
  return { ok: true, messageId: info.messageId };
}
