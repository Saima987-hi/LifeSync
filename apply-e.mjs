import fs from "fs";
const patch = (file, done, from, to) => {
  const s = fs.readFileSync(file, "utf8");
  if (s.includes(done)) return console.log("Already done:", file);
  if (!(typeof from === "string" ? s.includes(from) : from.test(s))) return console.log("NOT FOUND in", file);
  fs.writeFileSync(file, s.replace(from, () => to));
  console.log("Updated:", file);
};
const app = "frontend/src/App.jsx", ai = "backend/routes/aiRoutes.js", server = "backend/server.js";
patch("backend/models/modules.js", "parent: String", /goals: make\("Goal".*/, 'goals: make("Goal", { type: String, parent: String, priority: String, category: String, period: String, due: Date, progress: num(100) }),');
patch("backend/models/User.js", "university", /password: \{.*\},/, 'password: { type: String, required: true, select: false },\n    major: String, university: String, phone: String, bio: String,');
patch(server, "profileRoutes", 'app.use(errorHandler);', 'app.use("/api/profile", profileRoutes);\napp.use(errorHandler);');
patch(server, "import profileRoutes", 'import express from "express";', 'import express from "express";\nimport profileRoutes from "./routes/profileRoutes.js";');
patch(ai, '"/chat"', "export default router;", `router.post("/chat", async (req, res) => {
  const { message } = req.body ?? {};
  if (typeof message !== "string" || !message.trim()) return res.status(400).json({ message: "Enter a message" });
  try { res.json({ text: await ask("You are a life planning assistant. Reply briefly in plain English. " + message.slice(0, 1000)) }); }
  catch (e) { fail(res, e); }
});
export default router;`);
patch(app, "pages/Goals", 'import Module from "./pages/Module";', 'import Module from "./pages/Module";\nimport Goals from "./pages/Goals";');
patch(app, 'element={<Goals />}', '<Route path="/ai"', '<Route path="/goals" element={<Goals />} />\n        <Route path="/ai"');
patch(app, '["_none"]', /\{\[[^\]]*"goals"\]\.map/, '{["_none"].map');
patch("frontend/src/components/Layout.jsx", "hidden-", "{links.map(", '{links.filter(([to]) => !JSON.parse(localStorage.getItem(`hidden-${user.id}`) || "[]").includes(to)).map(');
