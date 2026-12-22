const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ message: "Record pehle se mojood hai" });
  if (err.name === "ValidationError" || err.name === "CastError")
    return res.status(400).json({ message: "Data sahi nahi" });
  const status = err.status || 500;
  res.status(status).json({ message: status === 500 ? "Server error" : err.message });
};

export default errorHandler;