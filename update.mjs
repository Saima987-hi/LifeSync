import fs from "fs";
const edit = (file, pairs) => {
  let s = fs.readFileSync(file, "utf8");
  for (const [from, to] of pairs) {
    if (s.includes(from)) s = s.split(from).join(to);
    else console.log("NOT FOUND in", file, "->", from.slice(0, 50));
  }
  fs.writeFileSync(file, s);
};
const f = "frontend/src/", b = "backend/";

edit(f + "services/api.js", [["localStorage", "sessionStorage"]]);
edit(f + "context/AuthContext.jsx", [["localStorage", "sessionStorage"],
  ["const register = async (form) => saveSession(await registerUser(form));", "const register = (form) => registerUser(form);"]]);
edit(f + "pages/Auth.jsx", [
  ['import { Link, Navigate } from', 'import { Link, Navigate, useLocation, useNavigate } from'],
  ["const [busy, setBusy] = useState(false);", "const [busy, setBusy] = useState(false);\n  const navigate = useNavigate();\n  const msg = useLocation().state?.msg;"],
  ["await (signup ? register : login)(form);", 'await (signup ? register : login)(form);\n      if (signup) navigate("/login", { state: { msg: "Account created. Please sign in." } });'],
  ["{error && ", '{msg && <div className="alert alert-success">{msg}</div>}\n          {error && '],
  ["Server se connect nahi ho saka", "Could not connect to the server"]]);
edit(f + "pages/Personal.jsx", [
  ['import api from', 'import { useNavigate } from "react-router-dom";\nimport api from'],
  ["const [tasks, setTasks] = useState([]);", "const [tasks, setTasks] = useState([]);\n  const navigate = useNavigate();"],
  ["if (ok) { setForm(empty); setEditId(null); }", 'if (ok) { if (!editId) return navigate("/"); setForm(empty); setEditId(null); }'],
  ["Data load nahi hua", "Could not load data"], ["Koi task nahi mila.", "No tasks found."], ["Delete karna hai?", "Delete this task?"]]);
edit(f + "pages/Dashboard.jsx", [
  ["Data load nahi hua", "Could not load data"], ["Today's Schedule & Tasks", "Pending Tasks"],
  ['{today.length === 0 && <p className="muted">Aaj koi task nahi. Quick Add se banao.</p>}', '{tasks.every((t) => t.done) && <p className="muted">No pending tasks. Use Quick Add to create one.</p>}'],
  ["{today.map((t) => (", "{tasks.filter((t) => !t.done).map((t) => ("],
  ['<span>{new Date(t.due).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>', '<span>{t.due ? new Date(t.due).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "No date"}</span>']]);
edit(f + "pages/Module.jsx", [["Data load nahi hua", "Could not load data"], ["Abhi koi record nahi. Upar se add karo.", "No records yet. Add one above."], ["Delete karna hai?", "Delete this record?"]]);
edit(f + "pages/AIPlanner.jsx", [["Aap ka goal?", "What is your goal?"], ["Plan tasks mein save ho gaya", "Plan saved to your tasks"]]);
edit(f + "App.jsx", [['import AIPlanner from "./pages/AIPlanner";', 'import AIPlanner from "./pages/AIPlanner";\nimport Settings from "./pages/Settings";'],
  ['<Route path="/ai" element={<AIPlanner />} />', '<Route path="/ai" element={<AIPlanner />} />\n        <Route path="/settings" element={<Settings />} />']]);

edit(b + "controllers/authController.js", [["Name, email aur password zaroori hain", "Name, email and password are required"], ["Email sahi nahi", "Invalid email"], ["Password kam az kam 6 characters ka ho", "Password must be at least 6 characters"], ["Ye email pehle se registered hai", "This email is already registered"], ["Email aur password likho", "Enter email and password"], ["Email ya password ghalat hai", "Wrong email or password"], ["User nahi mila", "User not found"]]);
edit(b + "controllers/taskController.js", [["Task nahi mila", "Task not found"]]);
edit(b + "middleware/authMiddleware.js", [["Pehle login karo", "Please sign in first"]]);
edit(b + "middleware/errorMiddleware.js", [["Record pehle se mojood hai", "Record already exists"], ["Data sahi nahi", "Invalid data"]]);
edit(b + "routes/moduleRoutes.js", [["Module nahi mila", "Module not found"], ["Record nahi mila", "Record not found"]]);
edit(b + "routes/aiRoutes.js", [["Goal likho", "Enter a goal"], ["AI abhi available nahi. Baad mein try karo.", "AI is unavailable. Please try again later."], ["Pehle kuch tasks add karo", "Add some tasks first"]]);

const css = f + "styles/global.css";
if (!fs.readFileSync(css, "utf8").includes("/* theme */")) fs.appendFileSync(css, `
/* theme */
header { display: flex; justify-content: space-between; align-items: center; gap: 12px; text-align: left; }
header input { max-width: 320px; }
.avatar { width: 34px; height: 34px; object-fit: cover; }
.menu { position: absolute; right: 0; top: 44px; width: 220px; z-index: 5; }
[data-bs-theme="dark"] body { background: #11142a; color: #e8e9f5; }
[data-bs-theme="dark"] :is(.box, header, .side, .ring span) { background: #1b1f3b; border-color: #333861; color: #e8e9f5; }
[data-bs-theme="dark"] .hero { background: #171b35; }
[data-bs-theme="dark"] .muted { color: #a5a9c6; }
[data-bs-theme="dark"] .tag { color: #1b1f3b; }
`);
console.log("Update finished");
