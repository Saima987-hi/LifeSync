import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    prefs: Object, major: String, university: String, phone: String, bio: String,
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);