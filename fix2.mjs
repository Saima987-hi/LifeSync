import fs from "fs";
const patch = (file, mark, from, to) => {
  const s = fs.readFileSync(file, "utf8");
  if (s.includes(mark)) return console.log("Already done:", file, mark);
  if (!(typeof from === "string" ? s.includes(from) : from.test(s))) return console.log("NOT FOUND in", file, mark);
  fs.writeFileSync(file, s.replace(from, () => to));
  console.log("Updated:", file);
};
const src = "frontend/src/";
const layout = src + "components/Layout.jsx", academic = src + "pages/Academic.jsx";

// profile menu bahar click par band, sidebar foran update
patch(layout, "modules-changed", "const [open, setOpen] = useState(false);", `const [open, setOpen] = useState(false);
  const [, setVersion] = useState(0);
  useEffect(() => {
    const close = (e) => { if (!e.target.closest(".profile-area")) setOpen(false); };
    const refresh = () => setVersion((v) => v + 1);
    document.addEventListener("mousedown", close);
    window.addEventListener("modules-changed", refresh);
    return () => { document.removeEventListener("mousedown", close); window.removeEventListener("modules-changed", refresh); };
  }, []);`);
patch(layout, "profile-area position", 'gap-2 position-relative">', 'gap-2 profile-area position-relative">');
patch(layout, "profile-card", /<div className="box menu">[\s\S]*?Logout<\/button>\s*<\/div>/, `<div className="box menu profile-card text-center">
                {avatar}
                <b className="d-block mt-2">{user.name}</b><p className="muted small text-break">{user.email}</p>
                <Link className="btn btn-sm btn-main w-100 mb-2" to="/settings" onClick={() => setOpen(false)}><i className="bi bi-gear" /> Profile & Settings</Link>
                <button className="btn btn-sm btn-outline-danger w-100" onClick={logout}><i className="bi bi-box-arrow-right" /> Logout</button>
              </div>`);
patch(src + "pages/Settings.jsx", "modules-changed", "setHidden(list);", 'setHidden(list); window.dispatchEvent(new Event("modules-changed"));');

// task save ke baad usi page par raho
patch(src + "pages/Personal.jsx", "setForm(null); }", 'setForm(null); if (!_id) navigate("/"); }', "setForm(null); }");

// table aur timer
patch(academic, "small academic", "table align-middle small", "table align-middle small academic");
patch(academic, 'w.priority || "-"', "{w.priority}</span>", '{w.priority || "-"}</span>');
patch(academic, "<StudyTimer", /<div className="box mb-3 text-center">[\s\S]*?(?=<div className="box mb-3">)/, "<StudyTimer create={create} target={semester?.hours ?? 3} done={week[6].hours} />\n          ");
patch(academic, "components/StudyTimer", 'from "../components/items";', 'from "../components/items";\nimport StudyTimer from "../components/StudyTimer";');

// AI planner controls
patch(src + "pages/AIPlanner.jsx", "ai-bar", /<div className="filters">\s*\{tab === tabs\[0\][\s\S]*?<\/button>\s*<\/div>/, `<div className="ai-bar">
            {tab === tabs[0] ? (
              <div className="input-group w-auto">
                <span className="input-group-text"><i className="bi bi-clock me-1" />Hours per week</span>
                <input type="number" min="1" max="100" className="form-control" style={{ maxWidth: 90 }} value={hours} onChange={(e) => setHours(e.target.value)} />
              </div>
            ) : <span />}
            <button className="btn btn-main px-4" disabled={busy || !goal.trim()} onClick={generate}><i className="bi bi-stars me-1" />{busy ? "Please wait..." : "Generate Plan"}</button>
          </div>`);

const css = src + "styles/global.css";
if (!fs.readFileSync(css, "utf8").includes("/* fix2 */")) fs.appendFileSync(css, `
/* fix2 */
.profile-card { width: 240px; box-shadow: 0 12px 30px #1b1f3b33; }
.academic th { color: #6b7088; font-weight: 600; background: #6366f112; }
.academic th, .academic td { white-space: nowrap; padding: 10px 8px; }
.academic td:first-child { white-space: normal; min-width: 190px; font-weight: 600; }
.academic td .btn-outline-secondary { margin-right: 6px; }
.timer { width: 170px; height: 170px; border-radius: 50%; margin: 0 auto 12px; display: grid; place-items: center; }
.timer div { width: 146px; height: 146px; border-radius: 50%; background: #fff; display: flex; flex-direction: column; justify-content: center; }
.timer b { font-size: 28px; font-variant-numeric: tabular-nums; }
[data-bs-theme="dark"] .timer div { background: #1b1f3b; }
.ai-bar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; background: #6366f112; border-radius: 10px; padding: 10px; margin-bottom: 14px; }
.form-check-input:checked { background-color: #6366f1; border-color: #6366f1; }
`);
