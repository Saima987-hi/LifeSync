import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true },
  category: { type: String, enum: ["Personal", "Academic", "Career", "Health", "Religious", "Home", "Finance", "Family", "Errand"], default: "Personal" },
  priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
  due: Date,
  done: { type: Boolean, default: false },
  completedAt: Date,
}, { timestamps: true });

export default mongoose.model("Task", taskSchema);
