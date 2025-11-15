import jwt from 'jsonwebtoken';

export function auth(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: payload.id,
      role: payload.role,
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      // NEW: expose companyName from token if present
      companyName: payload.companyName || "",
    };
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

export const requireAuth = auth;
export default auth;
