import fs from "fs";
const patch = (file, pattern, to) => {
  const s = fs.readFileSync(file, "utf8");
  if (s.includes(to)) return console.log("Already done:", file);
  if (!pattern.test(s)) return console.log("NOT FOUND in", file);
  fs.writeFileSync(file, s.replace(pattern, () => to));
  console.log("Updated:", file);
};
const m = "backend/models/modules.js", app = "frontend/src/App.jsx";
patch(m, /health: make\("HealthRecord".*/, 'health: make("HealthRecord", { type: String, date: Date, water: num(30), sleep: num(24), duration: num(1440), intensity: String, calories: num(10000), time: String, status: String, doneDates: [String], progress: num(100), note: String }),');
patch(m, /religious: make\("PrayerRecord".*/, 'religious: make("PrayerRecord", { type: String, date: Date, prayers: num(5), done: [String], quranPages: num(604), ayah: num(300), total: num(300), juz: num(30), doneDates: [String], progress: num(100), note: String }),');
patch(app, /\["health", "religious", /, '["');
patch(app, /import Module from "\.\/pages\/Module";/, 'import Module from "./pages/Module";\nimport Health from "./pages/Health";\nimport Religious from "./pages/Religious";');
patch(app, /<Route path="\/ai"/, '<Route path="/health" element={<Health />} />\n        <Route path="/religious" element={<Religious />} />\n        <Route path="/ai"');
patch("frontend/src/pages/Dashboard.jsx", /const h = latest\(health\), r = latest\(religious\);/, 'const todayLog = (list) => list.find((x) => x.type === "Day" && day(x.date) === ago(0)) || {};\n  const h = todayLog(health), r = todayLog(religious);');
