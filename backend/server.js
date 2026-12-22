import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";

const app = express();

app.use(cors({ origin: "http://localhost:5173" })); // React ka address
app.use(express.json()); // JSON data parhne ke liye

app.get("/api/health", (req, res) => {
  res.json({ message: "LifeSync API is running" });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});