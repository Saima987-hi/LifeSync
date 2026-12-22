import fs from "fs";
const patch = (file, pattern, to) => {
  const s = fs.readFileSync(file, "utf8");
  if (s.includes(to)) return console.log("Already done:", file);
  if (!pattern.test(s)) return console.log("NOT FOUND in", file);
  fs.writeFileSync(file, s.replace(pattern, () => to));
  console.log("Updated:", file);
};
const m = "backend/models/modules.js", app = "frontend/src/App.jsx";
patch(m, /academic: make\("Academic".*/, 'academic: make("Academic", { subject: String, type: String, due: Date, status: String, priority: String, credits: num(10), attendance: num(100), grade: String, hours: num(24), note: String, gpa: num(4), target: num(4), progress: num(100) }),');
patch(m, /career: make\("Career".*/, 'career: make("Career", { type: String, progress: num(100), status: String, level: String, tags: String, priority: String, due: Date, note: String }),');
patch(app, /\["academic", "career", /, '["');
patch(app, /import Module from "\.\/pages\/Module";/, 'import Module from "./pages/Module";\nimport Academic from "./pages/Academic";\nimport Career from "./pages/Career";');
patch(app, /<Route path="\/ai"/, '<Route path="/academic" element={<Academic />} />\n        <Route path="/career" element={<Career />} />\n        <Route path="/ai"');
patch("frontend/src/pages/Dashboard.jsx", /academic\.filter\(\(a\) => a\.status !== "Completed"\)/, 'academic.filter((a) => ["Assignment", "Quiz", "Exam"].includes(a.type) && a.status !== "Completed")');
