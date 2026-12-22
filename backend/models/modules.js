import mongoose from "mongoose";

// har module ki apni collection, user aur timestamps common
const make = (name, fields) => mongoose.model(name, new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true },
  ...fields,
}, { timestamps: true }));
const num = (max) => ({ type: Number, min: 0, max });

export default {
  routines: make("Routine", { time: String, doneDates: [String] }),
  events: make("Event", { date: Date }),
  academic: make("Academic", { subject: String, type: String, due: Date, status: String, priority: String, credits: num(10), attendance: num(100), grade: String, hours: num(24), note: String, gpa: num(4), target: num(4), progress: num(100) }),
  career: make("Career", { type: String, progress: num(100), status: String, level: String, tags: String, priority: String, due: Date, note: String }),
  health: make("HealthRecord", { date: Date, water: num(30), sleep: num(24), exercise: num(1440) }),
  religious: make("PrayerRecord", { date: Date, prayers: num(5), quranPages: num(604) }),
  goals: make("Goal", { category: String, period: String, due: Date, progress: num(100) }),
};
