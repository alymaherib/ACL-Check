/** Usage: requireRole('admin') or requireRole(Roles.ADMIN, Roles.EVENT_OFFICE) */
export function requireRole(...roles) {
  /** Allow array or varargs */
  const allowed = roles.flat();
  return (req, res, next) => {
    if (!req.user?.role) return res.status(401).json({ message: "Unauthorized" });
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden (role)" });
    }
    next();
  };
}
