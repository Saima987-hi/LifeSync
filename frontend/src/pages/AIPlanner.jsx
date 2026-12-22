import { useEffect, useState } from "react";
import api from "../services/api";
import { Head, Stat } from "../components/items";

const tabs = ["AI Weekly Schedule Generator", "AI Yearly Plan Breakdown", "Growth Assistant Chat"];

export default function AIPlanner() {
  const [tab, setTab] = useState(tabs[0]);
  const [goal, setGoal] = useState("");
  const [hours, setHours] = useState(10);
  const [plan, setPlan] = useState([]);
  const [reply, setReply] = useState("");
  const [insight, setInsight] = useState("");
  const [tasks, setTasks] = useState([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => api.get("/tasks").then((r) => setTasks(r.data));
  useEffect(() => { load().catch(() => setMsg("Could not load data")); }, []);
  const run = async (fn) => { setBusy(true); setMsg(""); try { await fn(); } catch (e) { setMsg(e.response?.data?.message || "Server error"); } setBusy(false); };
  const generate = () => run(async () => {
    if (tab === tabs[0]) return setPlan((await api.post("/ai/plan", { goal, hours })).data.map((t) => ({ ...t, ok: true })));
    const prefix = tab === tabs[1] ? "Break this goal into monthly targets, weekly actions and daily tasks: " : "";
    setReply((await api.post("/ai/chat", { message: prefix + goal })).data.text);
  });
  const approve = () => run(async () => {
    for (const { ok, ...t } of plan) if (ok) await api.post("/tasks", t);
    setPlan([]); await load(); setMsg("Saved to your calendar ✅");
  });
  const change = (i, data) => setPlan(plan.map((p, j) => (j === i ? { ...p, ...data } : p)));
  const days = [...new Set(plan.map((p) => new Date(p.due).toDateString()))];
  const score = tasks.length ? Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100) : 0;

  return (
    <>
      <Head title="AI Life Planner & Growth Assistant" text="Leverage intelligent planning, schedule optimization, and personalized growth insights" button="New AI Consultation" onClick={() => { setGoal(""); setPlan([]); setReply(""); }} />
      {msg && <div className="alert alert-info mt-2">{msg}</div>}
      <div className="stats">
        <Stat icon="stars" name="AI Life Plan Status" value={plan.length ? "Draft Ready" : "No Draft"} note="Review before saving" />
        <Stat icon="clock" name="AI Weekly Optimization" value={`${plan.length} Items Proposed`} note={`${hours} hours per week`} />
        <Stat icon="graph-up-arrow" name="Growth Recommendations" value={insight ? "Insights Ready" : "Not analyzed"} note="Based on your tasks" />
        <Stat icon="circle-half" name="Estimated Balance Score" value={`${score} / 100`} note="Completed tasks" />
      </div>
      <div className="gp">
        <div className="box">
          <h6>Intelligent Life Planning Tools</h6>
          <div className="tabs mb-3">{tabs.map((t) => <button key={t} className={t === tab ? "on" : ""} onClick={() => { setTab(t); setReply(""); }}>{t}</button>)}</div>
          <textarea className="form-control mb-2" rows="3" placeholder="Goal: what do you want to achieve?" value={goal} onChange={(e) => setGoal(e.target.value)} />
          <div className="ai-bar">
            {tab === tabs[0] ? (
              <div className="input-group w-auto">
                <span className="input-group-text"><i className="bi bi-clock me-1" />Hours per week</span>
                <input type="number" min="1" max="100" className="form-control" style={{ maxWidth: 90 }} value={hours} onChange={(e) => setHours(e.target.value)} />
              </div>
            ) : <span />}
            <button className="btn btn-main px-4" disabled={busy || !goal.trim()} onClick={generate}><i className="bi bi-stars me-1" />{busy ? "Please wait..." : "Generate Plan"}</button>
          </div>
          {tab === tabs[0] ? (
            <>
              <div className="d-grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))" }}>
                {days.map((d) => <div key={d}><b>{new Date(d).toLocaleDateString("en-US", { weekday: "long" })}</b>{plan.filter((p) => new Date(p.due).toDateString() === d).map((p, i) => <div key={i} className={`tag ${p.priority} d-block my-1`}>{p.title}</div>)}</div>)}
              </div>
              <p className="small muted mt-2">AI suggestions are suggestions only. Review and approve before saving.</p>
            </>
          ) : <p style={{ whiteSpace: "pre-wrap" }}>{reply}</p>}
        </div>
        <div>
          <div className="box mb-3"><h6><i className="bi bi-stars" />AI Personal Growth Assistant Insights ✨</h6><p className="small" style={{ whiteSpace: "pre-wrap" }}>{insight || "Analyze your real task progress."}</p><button className="btn btn-sm btn-outline-secondary" disabled={busy} onClick={() => run(async () => setInsight((await api.post("/ai/insights")).data.text))}>Analyze my progress</button></div>
          <div className="box"><h6><i className="bi bi-clipboard-check" />AI Action Plan approval checklist</h6>
            {plan.map((p, i) => <div className="row-line" key={i}><input type="checkbox" checked={p.ok} onChange={() => change(i, { ok: !p.ok })} /><input className="form-control form-control-sm grow" value={p.title} onChange={(e) => change(i, { title: e.target.value })} /></div>)}
            <button className="btn btn-sm btn-main mt-2" disabled={busy || !plan.some((p) => p.ok)} onClick={approve}>Approve & Save to My Calendar</button>
          </div>
        </div>
      </div>
    </>
  );
}
