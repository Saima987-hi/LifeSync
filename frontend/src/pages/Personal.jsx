import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const empty = { title: "", category: "Personal", priority: "Medium", due: "" };
const cats = ["Personal", "Academic", "Career", "Health", "Religious"];
const levels = ["High", "Medium", "Low"];
const toInput = (d) => (d ? new Date(new Date(d) - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

export default function Personal() {
  const [tasks, setTasks] = useState([]);
  const navigate = useNavigate();
  const navigate = useNavigate();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState({ search: "", category: "", priority: "", status: "", today: false });
  const [error, setError] = useState("");

  const load = () => api.get("/tasks").then((r) => setTasks(r.data));
  const run = async (action) => {
    setError("");
    try { await action(); await load(); return true; }
    catch (e) { setError(e.response?.data?.message || "Server error"); return false; }
  };
  useEffect(() => { load().catch(() => setError("Could not load data")); }, []);

  const save = async (e) => {
    e.preventDefault();
    const data = { ...form, due: form.due ? new Date(form.due).toISOString() : null };
    const ok = await run(() => (editId ? api.put(`/tasks/${editId}`, data) : api.post("/tasks", data)));
    if (ok) { if (!editId) return navigate("/"); setForm(empty); setEditId(null); }
  };
  const shown = tasks.filter((t) =>
    t.title.toLowerCase().includes(filter.search.toLowerCase()) &&
    (!filter.category || t.category === filter.category) &&
    (!filter.priority || t.priority === filter.priority) &&
    (!filter.status || String(t.done) === filter.status) &&
    (!filter.today || (t.due && new Date(t.due).toDateString() === new Date().toDateString())));
  const done = tasks.filter((t) => t.done).length;
  const rate = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const groups = [...levels.map((l) => [`${l} Priority`, shown.filter((t) => !t.done && t.priority === l)]), ["Completed", shown.filter((t) => t.done)]];

  const select = (value, onChange, options, all) => (
    <select className="form-select w-auto" value={value} onChange={(e) => onChange(e.target.value)}>
      {all && <option value="">{all}</option>}
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <>
      <div className="title"><div><h3>Personal Tasks & Daily Routines</h3><p className="muted">Manage, filter and track your daily tasks</p></div></div>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="filters">
        <input className="form-control w-auto" placeholder="Filter tasks..." onChange={(e) => setFilter({ ...filter, search: e.target.value })} />
        {select(filter.category, (v) => setFilter({ ...filter, category: v }), cats, "Category: All")}
        {select(filter.priority, (v) => setFilter({ ...filter, priority: v }), levels, "Priority: All")}
        <select className="form-select w-auto" onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
          <option value="">Status: All</option><option value="false">Pending</option><option value="true">Completed</option>
        </select>
        <label><input type="checkbox" onChange={(e) => setFilter({ ...filter, today: e.target.checked })} /> Due today</label>
      </div>
      <p className="box py-2">Total: <b>{tasks.length}</b> · Pending: <b>{tasks.length - done}</b> · Completed: <b>{done}</b></p>
      <div className="two wide">
        <div className="box">
          <form className="filters" onSubmit={save}>
            <input className="form-control grow" placeholder="Add a task..." value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            {select(form.category, (v) => setForm({ ...form, category: v }), cats)}
            {select(form.priority, (v) => setForm({ ...form, priority: v }), levels)}
            <input className="form-control w-auto" type="datetime-local" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
            <button className="btn btn-main">{editId ? "Save" : "Add"}</button>
            {editId && <button type="button" className="btn btn-light" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
          </form>
          {shown.length === 0 && <p className="muted">No tasks found.</p>}
          {groups.map(([name, list]) => list.length > 0 && (
            <div key={name}>
              <h6 className="mt-3">{name} ({list.length})</h6>
              {list.map((t) => (
                <div className="row-line" key={t._id}>
                  <input type="checkbox" checked={t.done} onChange={() => run(() => api.put(`/tasks/${t._id}`, { done: !t.done }))} />
                  <span className={`grow ${t.done ? "text-decoration-line-through muted" : ""}`}>{t.title}</span>
                  <span className="tag">{t.category}</span><span className={`tag ${t.priority}`}>{t.priority}</span>
                  {t.due && <small>{new Date(t.due).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</small>}
                  <button className="btn btn-sm" onClick={() => { setEditId(t._id); setForm({ title: t.title, category: t.category, priority: t.priority, due: toInput(t.due) }); }}>Edit</button>
                  <button className="btn btn-sm text-danger" onClick={() => window.confirm("Delete this task?") && run(() => api.delete(`/tasks/${t._id}`))}>Delete</button>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="box text-center">
          <h6>Completion Rate</h6>
          <div className="ring" style={{ background: `conic-gradient(#6366f1 ${rate}%, #e8e8f3 0)` }}><span>{rate}%</span></div>
          <p>{done} completed, {tasks.length - done} remaining</p>
        </div>
      </div>
    </>
  );
}
