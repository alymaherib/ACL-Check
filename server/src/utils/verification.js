import jwt from "jsonwebtoken";

const { JWT_SECRET, SERVER_PUBLIC_URL, CLIENT_URL } = process.env;

/** Build a signed one-click verification link that hits /api/auth/verify */
export function buildVerifyLink(user) {
  if (!JWT_SECRET) throw new Error("Missing JWT_SECRET");
  const token = jwt.sign(
    { sub: String(user._id || user.id), purpose: "verify" },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
  const base = (SERVER_PUBLIC_URL || "http://localhost:5001").replace(/\/+$/, "");
  return `${base}/api/auth/verify?token=${encodeURIComponent(token)}`;
}

/** After verifying, always land on the login page with a flag */
export function verifiedRedirectUrl(success) {
  const base = (CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "");
  return success ? `${base}/login?verified=1` : `${base}/login?verified=0`;
}
