import fs from "fs";
const patch = (file, mark, from, to) => {
  const s = fs.readFileSync(file, "utf8");
  if (s.includes(mark)) return console.log("Already done:", file);
  if (!s.includes(from)) return console.log("NOT FOUND in", file, mark);
  fs.writeFileSync(file, s.replace(from, () => to));
  console.log("Updated:", file);
};
patch("backend/models/User.js", "prefs:", "major: String,", "prefs: Object, major: String,");
patch("backend/server.js", 'limit: "4mb"', "express.json()", 'express.json({ limit: "4mb" })');
patch("backend/routes/profileRoutes.js", '"/prefs"', "export default router;", `router.put("/prefs", async (req, res) => {
  await User.findByIdAndUpdate(req.userId, { prefs: req.body });
  res.json({ message: "Saved" });
});
export default router;`);
const layout = "frontend/src/components/Layout.jsx";
patch(layout, "<PrefsSync", "<main>", "<PrefsSync id={user.id} setPhoto={setPhoto} />\n        <main>");
patch(layout, "import PrefsSync", 'import useAuth from "../hooks/useAuth";', 'import useAuth from "../hooks/useAuth";\nimport PrefsSync from "./PrefsSync";');
