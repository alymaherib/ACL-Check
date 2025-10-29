/** 404 for unmatched routes (mount last) */
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

/** Central error handler */
export function errorHandler(err, req, res, _next) {
  const isProd = (process.env.NODE_ENV || "development") === "production";
  let status = err.status || 500;
  let message = err.message || "Server error";

  // Mongoose common errors
  if (err.name === "CastError") { status = 400; message = "Invalid id"; }
  if (err.name === "ValidationError") { status = 400; message = err.message; }
  if (err.code === 11000) { status = 409; message = "Duplicate key"; }

  // JWT
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    status = 401; message = "Invalid or expired token";
  }

  const body = { message };
  if (!isProd) body.stack = err.stack;

  res.status(status).json(body);
}
