import { Router } from "express";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import protect from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.get("/", async (req, res) => res.json({ user: await User.findById(req.userId), db: mongoose.connection.name, ai: Boolean(process.env.GEMINI_API_KEY), model: process.env.GEMINI_MODEL }));
router.put("/", async (req, res) => {
  const data = {};
  for (const k of ["name", "major", "university", "phone", "bio"]) if (typeof req.body?.[k] === "string") data[k] = req.body[k];
  res.json({ user: await User.findByIdAndUpdate(req.userId, data, { returnDocument: "after", runValidators: true }) });
});
router.put("/password", async (req, res) => {
  const { current, next } = req.body ?? {};
  const user = await User.findById(req.userId).select("+password");
  if (typeof current !== "string" || !(await bcrypt.compare(current, user.password))) return res.status(400).json({ message: "Current password is wrong" });
  if (typeof next !== "string" || next.length < 6) return res.status(400).json({ message: "New password must be at least 6 characters" });
  user.password = await bcrypt.hash(next, 10);
  await user.save();
  res.json({ message: "Password changed" });
});
router.put("/prefs", async (req, res) => {
  await User.findByIdAndUpdate(req.userId, { prefs: req.body });
  res.json({ message: "Saved" });
});
export default router;
