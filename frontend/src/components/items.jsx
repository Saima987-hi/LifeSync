import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/b.css";

export const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "No date");

// ek module ka data, form aur CRUD
export function useItems(name, fields) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const url = `/modules/${name}`;
  const load = () => api.get(url).then((r) => setItems(r.data));
  useEffect(() => { load().catch(() => setError("Could not load data")); }, []);
  const run = async (fn) => {
    setError("");
    try { await fn(); await load(); return true; }
    catch (e) { setError(e.response?.data?.message || "Server error"); return false; }
  };
  const update = (id, data) => run(() => api.put(`${url}/${id}`, data));
  const create = (data) => run(() => api.post(url, data));
  const open = (type, item = {}) => setForm({ ...item, type });
  const submit = async (e) => {
    e.preventDefault();
    const { _id, createdAt, updatedAt, __v, user, ...data } = form;
    if (await (_id ? update(_id, data) : create(data))) setForm(null);
  };
  const actions = (item) => (
    <span className="text-nowrap">
      <button className="act" aria-label="Edit" onClick={() => open(item.type, item)}><i className="bi bi-pencil" /></button>
      <button className="act" aria-label="Delete" onClick={() => window.confirm("Delete this item?") && run(() => api.delete(`${url}/${item._id}`))}><i className="bi bi-trash" /></button>
    </span>
  );
  const editor = (
    <>
      {error && <div className="alert alert-danger mt-2">{error}</div>}
      {form && (
        <form className="box filters align-items-end mt-3" onSubmit={submit}>
          <b className="w-100">{form._id ? "Edit" : "Add"} {form.type}</b>
          {["title", ...fields[form.type]].map((k) => {
            const [label, kind] = k === "title" ? ["Title", "text"] : fields.labels[k];
            const value = kind === "date" ? (form[k] || "").slice(0, 10) : form[k] ?? "";
            const change = (e) => setForm({ ...form, [k]: e.target.value });
            return (
              <label key={k} className="grow">{label}
                {Array.isArray(kind)
                  ? <select className="form-select" value={value} onChange={change}><option value="">Select</option>{kind.map((o) => <option key={o}>{o}</option>)}</select>
                  : <input className="form-control" type={kind} step="any" min="0" value={value} onChange={change} required={k === "title"} />}
              </label>
            );
          })}
          <button className="btn btn-main">Save</button><button type="button" className="btn btn-light" onClick={() => setForm(null)}>Cancel</button>
        </form>
      )}
    </>
  );
  const of = (...types) => items.filter((i) => types.includes(i.type));
  return { of, open, actions, editor, update, create };
}

export const Head = ({ title, text, button, onClick }) => (
  <div className="title"><div><h3>{title}</h3><span className="muted">{text}</span></div><button className="btn btn-main" onClick={onClick}>+ {button}</button></div>
);
export const Stat = ({ icon, name, value, note, bar }) => (
  <div className="box"><small><i className={`bi bi-${icon} accent`} /> {name}</small><h4>{value}</h4><small className="muted">{note}</small>{bar != null && <div className="bar"><i style={{ width: `${bar}%` }} /></div>}</div>
);
