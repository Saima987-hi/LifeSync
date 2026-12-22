import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import useAuth from "../hooks/useAuth";

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/tasks").then((r) => setTasks(r.data)).catch(() => setError("Could not load data"));
  }, []);
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!tasks) return <p>Loading...</p>;

  const percent = (list) => (list.length ? Math.round((list.filter((t) => t.done).length / list.length) * 100) : 0);
  const today = tasks.filter((t) => t.due && new Date(t.due).toDateString() === new Date().toDateString());
  const upcoming = tasks.filter((t) => !t.done && t.due && new Date(t.due) > new Date());
  const cards = [
    ["Overall Life Sync", `${percent(tasks)}%`, "All tasks completed"],
    ["Today's Tasks", `${today.filter((t) => t.done).length} / ${today.length} Done`, `High priority: ${today.filter((t) => !t.done && t.priority === "High").length} left`],
    ["Academic & Study", `${tasks.filter((t) => !t.done && t.category === "Academic").length} Pending`, "Academic tasks"],
    ["Upcoming Deadlines", upcoming.length, upcoming[0]?.title || "Nothing upcoming"],
  ];

  return (
    <>
      <div className="title">
        <div><h3>Hello, {user.name}! 👋 Welcome back to LifeSync</h3><p className="muted">{new Date().toDateString()}</p></div>
        <Link className="btn btn-main" to="/personal">+ Quick Add</Link>
      </div>
      <div className="cards">
        {cards.map(([name, value, note]) => <div className="box" key={name}><small>{name}</small><h3>{value}</h3><small className="muted">{note}</small></div>)}
      </div>
      <div className="two">
        <div className="box">
          <h6>Today's Schedule & Tasks</h6>
          {today.length === 0 && <p className="muted">No tasks for today. Use Quick Add to create one.</p>}
          {today.map((t) => (
            <div className="row-line" key={t._id}>
              <span>{new Date(t.due).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
              <span className="grow">{t.done ? "✅" : "⚪"} {t.title}</span>
              <span className={`tag ${t.priority}`}>{t.priority}</span>
            </div>
          ))}
        </div>
        <div className="box">
          <h6>Life Sync by Category</h6>
          {["Personal", "Academic", "Career", "Health", "Religious"].map((c) => {
            const p = percent(tasks.filter((t) => t.category === c));
            return <div key={c} className="mb-3"><div className="d-flex justify-content-between"><span>{c}</span><b>{p}%</b></div><div className="bar"><i style={{ width: `${p}%` }} /></div></div>;
          })}
        </div>
      </div>
    </>
  );
}
