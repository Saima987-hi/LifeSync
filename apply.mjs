import fs from "fs";
const patch = (file, check, from, to) => {
  let s = fs.readFileSync(file, "utf8");
  if (s.includes(check)) return console.log("Already done:", file);
  if (!s.includes(from)) return console.log("NOT FOUND in", file);
  fs.writeFileSync(file, s.replace(from, to));
  console.log("Updated:", file);
};
patch("backend/models/modules.js", "routines:", "export default {", 'export default {\n  routines: make("Routine", { time: String, doneDates: [String] }),\n  events: make("Event", { date: Date }),');
patch("backend/models/Task.js", '"Errand"', '"Religious"]', '"Religious", "Home", "Finance", "Family", "Errand"]');
patch("frontend/src/components/Layout.jsx", "bi-bell", '<button className="btn p-0"', '<button className="btn" title="Notifications coming soon" disabled><i className="bi bi-bell" /></button>\n            <button className="btn p-0"');
