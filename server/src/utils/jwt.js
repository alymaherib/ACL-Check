import jwt from "jsonwebtoken";
const { JWT_SECRET, JWT_EXPIRES } = process.env;

/** Signs an access token with the fields the app needs often */
export function signToken(user) {
  if (!JWT_SECRET) throw new Error("Missing JWT_SECRET");
  const payload = {
    sub: String(user._id || user.id),
    id: String(user._id || user.id),
    role: user.role,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
  };
  const expiresIn = JWT_EXPIRES || "7d";
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}
