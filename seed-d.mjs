const API = "http://localhost:5000/api";
const [email, password] = process.argv.slice(2);
let token;
const call = async (path, body) => {
  const r = await fetch(API + path, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  const data = await r.json();
  if (!r.ok) throw new Error(data.message);
  return data;
};
token = (await call("/auth/login", { email, password })).token;
const day = (n) => new Date(Date.now() - n * 86400000).toLocaleDateString("en-CA");
const add = async (module, type, list) => {
  const old = await call(`/modules/${module}`);
  for (const item of list)
    if (!old.some((o) => o.type === type && o.title === item.title && (!item.date || o.date?.startsWith(item.date)))) await call(`/modules/${module}`, { type, ...item });
  console.log("Added", module, type);
};
const titles = (list) => list.map((title) => ({ title }));
await add("health", "Day", [7.4, 8, 7.8, 6.5, 7.5, 7.2, 6.8].map((sleep, n) => ({ title: "Daily log", date: day(n), sleep, water: n ? 8 : 5 })));
await add("health", "Workout", [["Cardio Run (Outdoor)", 30, "Moderate", 240, "07:15", "Completed"], ["Strength Training (Full Body)", 25, "High", 180, "18:30", "Today"], ["Evening Stretching & Yoga", 15, "Low", 50, "20:30", "Pending"]].map(([title, duration, intensity, calories, time, status]) => ({ title, duration, intensity, calories, time, status, date: day(0) })));
await add("health", "Habit", titles(["Daily morning stretching (10 mins)", "Take daily vitamins / supplements", "Limit screen time before bed", "Walk 8,000 steps"]));
await add("health", "Goal", [{ title: "Workout 4x per week", progress: 75, note: "3/4 this week" }, { title: "Average 7+ hrs sleep", progress: 71, note: "5/7 days on track" }]);
await add("religious", "Day", [4, 4, 5, 5, 4, 5, 5].map((prayers, n) => ({ title: "Daily log", date: day(n), prayers, done: ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].slice(0, prayers).map((p) => `${p}|Individual`), quranPages: 2 })));
await add("religious", "Quran", [{ title: "Surah Al-Kahf", ayah: 45, total: 110 }]);
await add("religious", "Habit", titles(["Morning Adhkar", "Evening Adhkar", "Daily Istighfar & Tasbih", "Tahajjud / Night Prayer"]));
await add("religious", "Goal", [{ title: "Read Surah Al-Baqarah this month", progress: 82 }, { title: "Memorize Last 10 Surahs", progress: 60, note: "6/10 completed" }]);
console.log("Done. Refresh the browser.");
