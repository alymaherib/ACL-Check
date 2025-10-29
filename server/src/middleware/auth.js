import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const { JWT_SECRET } = process.env;

/** Require a valid Bearer JWT; attaches req.user = {id, role, email, firstName, lastName} */
export function requireAuth(req, res, next) {
  try {
    const hdr = req.headers.authorization || "";
    const m = hdr.match(/^Bearer\s+(.+)$/i);
    if (!m) return res.status(401).json({ message: "Missing Authorization bearer token" });

    if (!JWT_SECRET) throw new Error("JWT_SECRET not configured");
    const payload = jwt.verify(m[1], JWT_SECRET);

    req.user = {
      id: payload.id || payload._id || payload.userId || payload.sub,
      role: payload.role,
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
    };
    if (!req.user.id || !req.user.role) {
      return res.status(401).json({ message: "Invalid token payload" });
    }
    next();
  } catch (e) {
    const code = e.name === "TokenExpiredError" ? 401 : 401;
    return res.status(code).json({ message: "Invalid or expired token" });
  }
}

/**
 * Optional extra gate if you want it on some routes:
 * – fetches user to ensure not blocked and (if required) verified
 */
export async function requireVerifiedNotBlocked(req, res, next) {
  try {
    if (!req.user?.id) return res.status(401).json({ message: "Unauthorized" });
    const u = await User.findById(req.user.id).select("blocked verified mustVerifyViaEmail");
    if (!u) return res.status(401).json({ message: "Unauthorized" });
    if (u.blocked) return res.status(403).json({ message: "Account is blocked" });
    if (u.mustVerifyViaEmail && !u.verified) {
      return res.status(403).json({ message: "Email not verified yet" });
    }
    next();
  } catch (e) { next(e); }
}
