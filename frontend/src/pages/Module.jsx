import { useEffect, useState } from "react";
import api from "../services/api";

// [field, label, type ya options]
const date = (name, label) => [name, label, "date"];
const n = (name, label) => [name, label, "number"];
const config = {
  academic: ["Academic Study", [["subject", "Subject", "text"], ["type", "Type", ["Assignment", "Quiz", "Exam", "Study Goal"]], date("due", "Due date"), ["status", "Status", ["Pending", "Completed"]]]],
  career: ["Career & Growth", [["type", "Type", ["Skill", "Course", "Project", "Application"]], n("progress", "Progress %"), ["status", "Status", ["Pending", "In Progress", "Completed"]]]],
  health: ["Health & Wellness", [date("date", "Date"), n("water", "Water (glasses)"), n("sleep", "Sleep (hours)"), n("exercise", "Exercise (min)")]],
  religious: ["Religious Growth", [date("date", "Date"), n("prayers", "Prayers (0-5)"), n("quranPages", "Quran pages")]],
  goals: ["Goals & Yearly Overview", [["category", "Category", ["Personal", "Academic", "Career", "Health", "Religious"]], ["period", "Period", ["Yearly", "Monthly", "Weekly"]], date("due", "Deadline"), n("progress", "Progress %")]],
};

export default function Module({ name }) {
  const [heading, fields] = config[name];
  const blank = Object.fromEntries([["title", ""], ...fields.map(([k, , t]) => [k, Array.isArray(t) ? t[0] : ""])]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const url = `/modules/${name}`;
  const load = () => api.get(url).then((r) => setItems(r.data));
  useEffect(() => { load().catch(() => setError("Could not load data")); }, []);

  const run = async (action) => {
    setError("");
    try { await action(); await load(); return true; }
    catch (e) { setError(e.response?.data?.message || "Server error"); return false; }
  };
  const save = async (e) => {
    e.preventDefault();
    if (await run(() => (editId ? api.put(`${url}/${editId}`, form) : api.post(url, form)))) { setForm(blank); setEditId(null); }
  };
  const edit = (item) => {
    setEditId(item._id);
    setForm(Object.fromEntries(Object.keys(blank).map((k) => [k, String(item[k] ?? "").replace(/T.*Z$/, "")])));
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <h3>{heading}</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <form className="box filters align-items-end" onSubmit={save}>
        <label className="grow">Title<input className="form-control" value={form.title} onChange={set("title")} required /></label>
        {fields.map(([k, label, type]) => (
          <label key={k}>{label}
            {Array.isArray(type)
              ? <select className="form-select" value={form[k]} onChange={set(k)}>{type.map((o) => <option key={o}>{o}</option>)}</select>
              : <input className="form-control" type={type} min="0" step="any" value={form[k]} onChange={set(k)} />}
          </label>
        ))}
        <button className="btn btn-main">{editId ? "Save" : "Add"}</button>
        {editId && <button type="button" className="btn btn-light" onClick={() => { setEditId(null); setForm(blank); }}>Cancel</button>}
      </form>
      <div className="box">
        {items.length === 0 && <p className="muted m-0">No records yet. Add one above.</p>}
        {items.map((item) => (
          <div className="row-line" key={item._id}>
            <b className="grow">{item.title}</b>
            {fields.map(([k, label, type]) => item[k] != null && item[k] !== "" && (
              <span className="tag" key={k}>{label}: {type === "date" ? new Date(item[k]).toLocaleDateString() : item[k]}</span>
            ))}
            <button className="btn btn-sm" onClick={() => edit(item)}>Edit</button>
            <button className="btn btn-sm text-danger" onClick={() => window.confirm("Delete this record?") && run(() => api.delete(`${url}/${item._id}`))}>Delete</button>
          </div>
        ))}
      </div>
    </>
  );
}
