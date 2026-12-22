import { useState } from "react";
import api from "../services/api";

export default function AIPlanner() {
  const [goal, setGoal] = useState("");
  const [hours, setHours] = useState(10);
  const [plan, setPlan] = useState([]);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (action) => {
    setBusy(true); setMsg("");
    try { await action(); } catch (e) { setMsg(e.response?.data?.message || "Server error"); }
    setBusy(false);
  };
  const approve = () => run(async () => {
    for (const t of plan) await api.post("/tasks", t);
    setPlan([]); setMsg("Plan saved to your tasks ✅");
  });

  return (
    <>
      <h3>AI Life Planner</h3>
      {msg && <div className="alert alert-info">{msg}</div>}
      <div className="box mb-3">
        <textarea className="form-control mb-2" placeholder="What is your goal?" value={goal} onChange={(e) => setGoal(e.target.value)} />
        <div className="filters">
          <label>Hours per week <input className="form-control" type="number" min="1" value={hours} onChange={(e) => setHours(e.target.value)} /></label>
          <button className="btn btn-main" disabled={busy || !goal.trim()} onClick={() => run(async () => setPlan((await api.post("/ai/plan", { goal, hours })).data))}>Generate plan</button>
          <button className="btn btn-outline-secondary" disabled={busy} onClick={() => run(async () => setText((await api.post("/ai/insights")).data.text))}>Analyze my progress</button>
          {busy && <span>Please wait...</span>}
        </div>
        {plan.map((t, i) => (
          <div className="row-line" key={i}>
            <input className="form-control grow" value={t.title} onChange={(e) => setPlan(plan.map((p, j) => (j === i ? { ...p, title: e.target.value } : p)))} />
            <span className={`tag ${t.priority}`}>{t.priority}</span>
            <button className="btn btn-sm text-danger" onClick={() => setPlan(plan.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        {plan.length > 0 && <button className="btn btn-main mt-2" disabled={busy} onClick={approve}>Approve & save</button>}
      </div>
      {text && <div className="box" style={{ whiteSpace: "pre-wrap" }}>{text}</div>}
    </>
  );
}
