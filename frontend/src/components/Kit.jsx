import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/b.css";

export const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "-");

export function useKit(names) {
  const [data, setData] = useState(Object.fromEntries(names.map((n) => [n, []])));
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const load = () => Promise.all(names.map((n) => api.get(`/modules/${n}`))).then((r) => setData(Object.fromEntries(names.map((n, i) => [n, r[i].data]))));
  useEffect(() => { load().catch(() => setError("Could not load data. Restart the backend.")); }, []);
  const run = async (fn) => {
    setError("");
    try { await fn(); await load(); return true; }
    catch (e) { setError(e.response?.data?.message || "Server error"); return false; }
  };
  const add = (kind, fields, item = {}) => setForm({ kind, fields, id: item._id, values: Object.fromEntries(fields.map(([k, , t]) => [k, item[k] != null ? String(item[k]).replace(/T.*Z$/, "") : Array.isArray(t) ? t[0] : ""])) });
  const save = async (e) => {
    e.preventDefault();
    const { kind, id, values } = form;
    if (await run(() => (id ? api.put(`/modules/${kind}/${id}`, values) : api.post(`/modules/${kind}`, values)))) setForm(null);
  };
  const update = (kind, id, values) => run(() => api.put(`/modules/${kind}/${id}`, values));
  const actions = (kind, fields, item) => (
    <span className="text-nowrap">
      <button className="act" aria-label="Edit" onClick={() => add(kind, fields, item)}><i className="bi bi-pencil" /></button>
      <button className="act" aria-label="Delete" onClick={() => window.confirm("Delete this item?") && run(() => api.delete(`/modules/${kind}/${item._id}`))}><i className="bi bi-trash" /></button>
    </span>
  );
  const set = (k, v) => setForm({ ...form, values: { ...form.values, [k]: v } });
  const panel = (
    <>
      {error && <div className="alert alert-danger">{error}</div>}
      {form && (
        <form className="box filters align-items-end my-3" onSubmit={save}>
          {form.fields.map(([k, label, type = "text"]) => (
            <label key={k} className="grow">{label}
              {Array.isArray(type)
                ? <select className="form-select" value={form.values[k]} onChange={(e) => set(k, e.target.value)}>{type.map((o) => <option key={o}>{o}</option>)}</select>
                : <input className="form-control" type={type} min="0" step="any" required={k === "title"} value={form.values[k]} onChange={(e) => set(k, e.target.value)} />}
            </label>
          ))}
          <button className="btn btn-main">Save</button>
          <button type="button" className="btn btn-light" onClick={() => setForm(null)}>Cancel</button>
        </form>
      )}
    </>
  );
  return { ...data, add, run, update, actions, panel };
}

export const Head = ({ title, sub, button, onClick }) => (
  <div className="title"><div><h3>{title}</h3><span className="muted">{sub}</span></div><button className="btn btn-main" onClick={onClick}>+ {button}</button></div>
);
export const Stat = ({ icon, name, value, note, bar }) => (
  <div className="box"><small><i className={`bi bi-${icon} accent`} /> {name}</small><h4>{value}</h4>{bar != null && <div className="bar mb-1"><i style={{ width: `${bar}%` }} /></div>}<small className="muted">{note}</small></div>
);
