import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const sendSession = (res, status, user) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.status(status).json({ token, user: { id: user._id, name: user.name, email: user.email } });
};

export const register = async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (![name, email, password].every((v) => typeof v === "string" && v.trim()))
    return res.status(400).json({ message: "Name, email and password are required" });
  if (!/^\S+@\S+\.\S+$/.test(email.trim()))
    return res.status(400).json({ message: "Invalid email address" });
  if (password.length < 6)
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  if (await User.findOne({ email: email.trim().toLowerCase() }))
    return res.status(409).json({ message: "This email is already registered" });
  const hashed = await bcrypt.hash(password, 10);
  sendSession(res, 201, await User.create({ name, email, password: hashed }));
};

export const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string")
    return res.status(400).json({ message: "Enter your email and password" });
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: "Incorrect email or password" });
  sendSession(res, 200, user);
};

export const getMe = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user: { id: user._id, name: user.name, email: user.email } });
};
