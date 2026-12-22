import { useItems, Head, Stat } from "../components/items";

export const key = (n = 0) => new Date(Date.now() - n * 86400000).toLocaleDateString("en-CA");
export const week = [6, 5, 4, 3, 2, 1, 0];
export const name = (n) => new Date(Date.now() - n * 86400000).toLocaleDateString("en-US", { weekday: "short" });

export const Chart = ({ values, max, unit = "" }) => (
  <div className="d-flex align-items-end gap-2 text-center small">
    {values.map((v, i) => <div className="flex-fill" key={i}>{v}{unit}<div style={{ height: (v / max) * 80 + 3, background: "#6366f1", borderRadius: 4 }} />{name(week[i])}</div>)}
  </div>
);
export const Habits = ({ title, list, update, actions, add }) => (
  <>
    <h6 className="mt-3"><i className="bi bi-check-circle" />{title}</h6>
    {list.map((h) => {
      const done = h.doneDates.includes(key());
      return <div className="row-line" key={h._id}><input type="checkbox" checked={done} onChange={() => update(h._id, { doneDates: done ? h.doneDates.filter((d) => d !== key()) : [...h.doneDates, key()] })} /><span className="grow">{h.title}</span>{actions(h)}</div>;
    })}
    <button className="btn btn-sm btn-link px-0" onClick={add}>+ Add Habit</button>
  </>
);
export const Goals = ({ title, list, actions, add }) => (
  <div className="box mb-3">
    <h6><i className="bi bi-bullseye" />{title}</h6>
    {list.map((g) => <div className="mb-2 small" key={g._id}><div className="d-flex justify-content-between"><b>{g.title}</b><span>{g.progress || 0}% {actions(g)}</span></div><div className="bar"><i style={{ width: `${g.progress || 0}%` }} /></div><span className="muted">{g.note}</span></div>)}
    <button className="btn btn-sm btn-link px-0" onClick={add}>+ Add Goal</button>
  </div>
);

const fields = {
  Workout: ["date", "duration", "intensity", "calories", "time", "status"], Habit: [], Goal: ["progress", "note"], Day: ["date", "water", "sleep"],
  labels: { date: ["Date", "date"], duration: ["Minutes", "number"], intensity: ["Intensity", ["Low", "Moderate", "High"]], calories: ["Calories burnt", "number"], time: ["Time", "time"], status: ["Status", ["Pending", "Today", "Completed"]], progress: ["Progress %", "number"], note: ["Note", "text"], water: ["Water glasses", "number"], sleep: ["Sleep hours", "number"] },
};

export default function Health() {
  const { of, open, actions, editor, update, create } = useItems("health", fields);
  const logs = of("Day"), workouts = of("Workout"), habits = of("Habit");
  const on = (n) => logs.find((l) => l.date?.startsWith(key(n))) || {};
  const today = on(0), water = today.water || 0;
  const setWater = (v) => { const data = { water: Math.min(30, v) }; return today._id ? update(today._id, data) : create({ type: "Day", title: "Daily log", date: key(), ...data }); };
  const sleeps = week.map((n) => on(n).sleep || 0);
  const logged = sleeps.filter(Boolean);
  const average = logged.length ? (logged.reduce((a, b) => a + b, 0) / logged.length).toFixed(1) : 0;
  const todays = workouts.filter((w) => w.date?.startsWith(key()));
  const sum = (k) => todays.reduce((t, w) => t + (w[k] || 0), 0);
  const ticked = habits.filter((h) => h.doneDates.includes(key())).length;

  return (
    <>
      <Head title="Health & Wellness Tracker" text="Monitor daily water intake, exercise activities, sleep duration, and wellness habits" button="Log Activity" onClick={() => open("Workout", { date: key() })} />
      {editor}
      <div className="stats">
        <Stat icon="droplet" name="Water Intake" value={`${water} / 8 Glasses (${water / 4}L)`} note="Goal: 2.0L" bar={Math.min(100, (water / 8) * 100)} />
        <Stat icon="activity" name="Exercise Activity" value={`${sum("duration")} min Active Today`} note={`Goal: 30 min • ${sum("calories")} kcal burned`} />
        <Stat icon="moon" name="Sleep Tracker" value={`${today.sleep || 0}h Last Night`} note={<>Target: 7-8 hrs <button className="act" onClick={() => open("Day", today._id ? today : { title: "Daily log", date: key() })}>Log sleep</button></>} />
        <Stat icon="calendar3" name="Habits Completed" value={`${ticked} / ${habits.length} Habits Done`} note="Today" />
      </div>
      <div className="gp">
        <div className="box">
          <h6>Daily Tracking & Exercise Logs</h6>
          <h6><i className="bi bi-droplet" />Water Hydration Tracker</h6>
          <div className="filters">
            <div className="fs-2 accent">{Array.from({ length: 8 }, (_, i) => <i key={i} className={`bi bi-cup${i < water ? "-fill" : ""} me-2`} />)}</div>
            <div className="grow text-end"><b>{water * 250} ml / 2,000 ml</b><div className="bar my-2"><i style={{ width: `${Math.min(100, water * 12.5)}%` }} /></div>
              {[["+ 250ml Glass", water + 1], ["+ 500ml Bottle", water + 2], ["Reset", 0]].map(([t, v]) => <button key={t} className="btn btn-sm btn-outline-secondary ms-1" onClick={() => setWater(v)}>{t}</button>)}
            </div>
          </div>
          <h6><i className="bi bi-lightning" />Exercise & Workout Logs</h6>
          <div className="table-responsive"><table className="table small align-middle">
            <thead><tr><th>Activity</th><th>Duration</th><th>Intensity</th><th>Burnt</th><th>Time</th><th>Status</th><th /></tr></thead>
            <tbody>{workouts.map((w) => <tr key={w._id}><td>{w.title}</td><td>{w.duration} mins</td><td>{w.intensity}</td><td>{w.calories} kcal</td><td>{w.time}</td><td><span className={`tag ${w.status === "Completed" ? "Low" : w.status === "Pending" ? "Medium" : ""}`}>{w.status}</span></td><td>{actions(w)}</td></tr>)}</tbody>
          </table></div>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => open("Workout", { date: key() })}>+ Log Workout</button>
          <Habits title="Healthy Habits Checklist" list={habits} update={update} actions={actions} add={() => open("Habit")} />
        </div>
        <div>
          <div className="box mb-3"><h6><i className="bi bi-moon" />Sleep & Recovery Analytics</h6><Chart values={sleeps} max={10} unit="h" /><small className="muted">Avg: {average} hrs/night</small></div>
          <Goals title="Wellness Goals (Monthly)" list={of("Goal")} actions={actions} add={() => open("Goal")} />
          <div className="box"><h6><i className="bi bi-heart" />Health History & Insights</h6><p className="small m-0">💡 <b>Tip:</b> {water < 8 ? `${8 - water} more glasses to reach your water goal today.` : "Great job, water goal reached!"}</p></div>
        </div>
      </div>
    </>
  );
}
