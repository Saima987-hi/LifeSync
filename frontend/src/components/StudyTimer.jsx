import { useEffect, useState } from "react";

export default function StudyTimer({ create, target, done }) {
  const [set, setSet] = useState({ h: 0, m: 25, s: 0 });
  const [left, setLeft] = useState(null);
  const [running, setRunning] = useState(false);
  const [topic, setTopic] = useState("");
  const [msg, setMsg] = useState("");
  const total = set.h * 3600 + set.m * 60 + set.s;
  const remaining = left ?? total;
  const percent = total ? ((total - remaining) / total) * 100 : 0;

  const log = async (seconds) => {
    if (seconds < 1) return setMsg("Set or run the timer first");
    const ok = await create({ type: "Session", title: topic || "Study session", hours: Number((seconds / 3600).toFixed(4)), due: new Date().toISOString() });
    if (ok) { setLeft(null); setRunning(false); setMsg(`Saved ${Math.floor(seconds / 60)} min ${seconds % 60} sec ✅`); }
  };
  useEffect(() => {
    if (!running) return;
    if (remaining <= 0) { setRunning(false); log(total); return; }
    const id = setTimeout(() => setLeft(remaining - 1), 1000);
    return () => clearTimeout(id);
  }, [running, remaining]);
  const text = [remaining / 3600, (remaining / 60) % 60, remaining % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");

  return (
    <div className="box mb-3 text-center">
      <h6 className="text-start"><i className="bi bi-stopwatch" />Study Session Timer & Tracker</h6>
      <div className="timer" style={{ background: `conic-gradient(#6366f1 ${percent}%, #e8e8f3 0)` }}>
        <div><b>{text}</b><small>{running ? "Focusing..." : "Ready"}</small></div>
      </div>
      <div className="d-flex gap-2 mb-2">
        {[["h", "Hours", 23], ["m", "Minutes", 59], ["s", "Seconds", 59]].map(([k, label, max]) => (
          <label key={k} className="flex-fill small">{label}
            <input type="number" className="form-control form-control-sm text-center" min="0" max={max} value={set[k]} disabled={left !== null}
              onChange={(e) => setSet({ ...set, [k]: Math.min(max, Math.max(0, Math.floor(Number(e.target.value)))) })} />
          </label>
        ))}
      </div>
      <input className="form-control form-control-sm mb-2" placeholder="What are you studying?" value={topic} onChange={(e) => setTopic(e.target.value)} />
      <button className="btn btn-sm btn-main me-1" disabled={!total} onClick={() => { setMsg(""); if (left === null) setLeft(total); setRunning(!running); }}>{running ? "Pause" : "Start"}</button>
      <button className="btn btn-sm btn-outline-danger me-1" disabled={left === null} onClick={() => log(total - remaining)}>End Session</button>
      <button className="btn btn-sm btn-outline-secondary" disabled={left !== null} onClick={() => log(total)}>+ Log Time</button>
      <p className="small muted mt-2 mb-0">{msg || `Target today: ${target}h (${done.toFixed(1)}h completed)`}</p>
    </div>
  );
}
