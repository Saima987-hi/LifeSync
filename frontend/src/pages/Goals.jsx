import { useItems, Head, Stat, fmt } from "../components/items";

const cats = ["Personal", "Academic", "Career", "Health", "Religious", "Goals"];
const avg = (l) => (l.length ? Math.round(l.reduce((t, g) => t + g.value, 0) / l.length) : 0);
const bar = (p) => <div className="bar"><i style={{ width: `${p}%` }} /></div>;
const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

export default function Goals() {
  const titles = [];
  const common = ["category", "priority", "due", "progress"];
  const fields = { Yearly: common, Monthly: ["parent", ...common], Weekly: ["parent", ...common], labels: { category: ["Category", cats], priority: ["Priority", ["High", "Medium", "Low"]], due: ["Deadline", "date"], progress: ["Progress %", "number"], parent: ["Part of goal", titles] } };
  const { of, open, actions, editor, update } = useItems("goals", fields);
  const all = of("Yearly", "Monthly", "Weekly");
  titles.push(...of("Yearly", "Monthly").map((g) => g.title));
  const value = (g) => { const kids = all.filter((k) => k.parent === g.title && k.type !== g.type && g.type !== "Weekly"); return kids.length ? Math.round(kids.reduce((t, k) => t + value(k), 0) / kids.length) : g.progress || 0; };
  const list = all.map((g) => ({ ...g, value: value(g) }));
  const [yearly, monthly, weekly] = ["Yearly", "Monthly", "Weekly"].map((t) => list.filter((g) => g.type === t));
  const done = (l) => l.filter((g) => g.value >= 100).length;
  const scores = cats.map((c) => avg(list.filter((g) => g.category === c)));
  const byMonth = months.map((_, i) => avg(list.filter((g) => g.due && new Date(g.due).getMonth() === i)));
  const best = cats[scores.indexOf(Math.max(...scores))];
  const point = (i, p) => [100 + Math.sin((i * Math.PI) / 3) * p * 0.7, 90 - Math.cos((i * Math.PI) / 3) * p * 0.7].join(",");
  const tree = (g, depth) => (
    <div key={g._id}>
      <div className="row-line" style={{ paddingLeft: depth * 20 }}>
        <input type="checkbox" checked={g.value >= 100} onChange={() => update(g._id, { progress: g.value >= 100 ? 0 : 100 })} />
        <span className="grow"><b>{g.type}:</b> {g.title}</span><small className="muted">{g.category} • {g.priority} • {fmt(g.due)} • {g.value}%</small>{actions(g)}
      </div>
      {g.type !== "Weekly" && list.filter((k) => k.parent === g.title && k.type !== g.type).map((k) => tree(k, depth + 1))}
    </div>
  );

  return (
    <>
      <Head title="Goals & Yearly Life Overview" text="Set yearly goals, breakdown into monthly targets and weekly actions across all 6 life categories" button="Create Yearly Goal" onClick={() => open("Yearly")} />
      {editor}
      <div className="stats">
        <Stat icon="graph-up" name="Yearly Goals Progress" value={`${yearly.length} Goals Set`} note={`${done(yearly)} Completed • ${yearly.length - done(yearly)} In-Progress • ${avg(yearly)}%`} bar={avg(yearly)} />
        <Stat icon="calendar3" name="Monthly Targets Met" value={`${done(monthly)} / ${monthly.length} Targets Completed`} />
        <Stat icon="check2-square" name="Weekly Actions Completion" value={`${weekly.length ? Math.round((done(weekly) / weekly.length) * 100) : 0}% Success Rate`} note={`${done(weekly)} of ${weekly.length} actions completed`} />
        <Stat icon="pie-chart" name="Category Sync Balance" value={`${scores.filter(Boolean).length} of 6 Domains`} note={list.length ? `Strongest: ${best}` : "Add goals to see balance"} />
      </div>
      <div className="gp">
        <div className="box">
          <h6>Yearly Life Goals breakdown by 6 Categories</h6>
          <div className="g3 mb-3">{cats.map((c, i) => { const l = list.filter((g) => g.category === c); return <div className="box" key={c}><div className="d-flex justify-content-between"><b>{c}</b><b>{scores[i]}%</b></div>{bar(scores[i])}<small className="muted">{done(l)} / {l.length} completed</small></div>; })}</div>
          <h6><i className="bi bi-bullseye" />Target Breakdown: Yearly → Monthly → Weekly Action Plan</h6>
          {yearly.map((g) => tree(g, 0))}
          <button className="btn btn-sm btn-outline-secondary me-2 mt-2" onClick={() => open("Monthly")}>+ Monthly Target</button>
          <button className="btn btn-sm btn-outline-secondary mt-2" onClick={() => open("Weekly")}>+ Weekly Action</button>
        </div>
        <div>
          <div className="box mb-3"><h6><i className="bi bi-calendar3" />Yearly Progress Heatmap & Timeline</h6>
            {[0, 1, 2, 3].map((q) => { const p = avg(list.filter((g) => g.due && Math.floor(new Date(g.due).getMonth() / 3) === q)); return <div className="row-line" key={q}><b className="grow">Q{q + 1}</b><span className={`tag ${p >= 75 ? "Low" : "Medium"}`}>{p}% Done</span></div>; })}
          </div>
          <div className="box mb-3"><h6><i className="bi bi-bar-chart" />Monthly Progress Report</h6>
            <svg viewBox="0 0 240 120" width="100%"><polyline fill="none" stroke="#6366f1" strokeWidth="2" points={byMonth.map((p, i) => `${i * 20 + 10},${100 - p * 0.9}`).join(" ")} />{months.map((m, i) => <text key={m} x={i * 20 + 10} y="116" fontSize="8" textAnchor="middle" fill="currentColor">{m}</text>)}</svg>
          </div>
          <div className="box"><h6><i className="bi bi-bullseye" />LifeSync Balance Radar</h6>
            <svg viewBox="0 0 200 180" width="100%"><polygon points={cats.map((_, i) => point(i, 100)).join(" ")} fill="none" stroke="#ccc" /><polygon points={scores.map((p, i) => point(i, p)).join(" ")} fill="#6366f155" stroke="#6366f1" />{cats.map((c, i) => { const [x, y] = point(i, 118).split(","); return <text key={c} x={x} y={y} fontSize="9" textAnchor="middle" fill="currentColor">{c}</text>; })}</svg>
          </div>
        </div>
      </div>
    </>
  );
}
