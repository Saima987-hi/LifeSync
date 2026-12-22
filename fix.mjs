import fs from "fs";

// in lines ki sirf pehli copy rakho
const files = {
  "frontend/src/App.jsx": [
    'import Settings from "./pages/Settings";',
    '<Route path="/settings" element={<Settings />} />',
  ],
  "frontend/src/pages/Auth.jsx": [
    "const navigate = useNavigate();",
    "const msg = useLocation().state?.msg;",
    'if (signup) navigate("/login", { state: { msg: "Account created. Please sign in." } });',
    '{msg && <div className="alert alert-success">{msg}</div>}',
  ],
  "frontend/src/pages/Personal.jsx": [
    'import { useNavigate } from "react-router-dom";',
    "const navigate = useNavigate();",
  ],
};

for (const [file, once] of Object.entries(files)) {
  const seen = new Set();
  const lines = fs.readFileSync(file, "utf8").split("\n").filter((line) => {
    const text = line.trim();
    if (!once.includes(text)) return true;
    if (seen.has(text)) return false;
    seen.add(text);
    return true;
  });
  fs.writeFileSync(file, lines.join("\n"));
  console.log("Fixed", file);
}