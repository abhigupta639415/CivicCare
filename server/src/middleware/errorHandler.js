export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  console.error("[error]", err.message);
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: details.join(", ") });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid identifier format" });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: "Duplicate resource already exists" });
  }
  if (err.name === "MulterError") {
    return res.status(400).json({ error: err.message });
  }
  const status = err.status || 500;
  res.status(status).json({ error: err.message || "Internal server error" });
}
