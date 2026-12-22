import { useItems, Head, Stat } from "../components/items";
import { key, week, Chart, Habits, Goals } from "./Health";

const prayers = [["Fajr", "sunrise"], ["Dhuhr", "sun"], ["Asr", "clock"], ["Maghrib", "sunset"], ["Isha", "moon-stars"]];
const fields = {
  Quran: ["ayah", "total", "juz"], Habit: [], Goal: ["progress", "note"], Bookmark: ["ayah"],
  labels: { ayah: ["Current ayah", "number"], total: ["Total ayahs in surah", "number"], juz: ["Juz completed", "number"], progress: ["Progress %", "number"], note: ["Note", "text"] },
};

export default function Religious() {
  const { of, open, actions, editor, update, create } = useItems("religious", fields);
  const logs = of("Day"), habits = of("Habit"), quran = of("Quran")[0];
  const on = (n) => logs.find((l) => l.date?.startsWith(key(n))) || {};
  const today = on(0), done = today.done || [];
  const save = (data) => (today._id ? update(today._id, data) : create({ type: "Day", title: "Daily log", date: key(), ...data }));
  const entry = (p) => done.find((d) => d.startsWith(p));
  const mark = (p, place) => { const list = done.filter((d) => !d.startsWith(p)); if (place !== null) list.push(`${p}|${place}`); save({ done: list, prayers: list.length }); };
  const counts = week.map((n) => on(n).prayers || 0);
  const rating = Math.round((counts.reduce((a, b) => a + b, 0) / 35) * 100);
  let streak = 0;
  while (on(streak + (today.prayers === 5 ? 0 : 1)).prayers === 5) streak++;
  const percent = quran?.total ? Math.min(100, Math.round((quran.ayah / quran.total) * 100)) : 0;
  const ticked = habits.filter((h) => h.doneDates.includes(key())).length;
  const pages = week.reduce((t, n) => t + (on(n).quranPages || 0), 0);
  const left = prayers.map(([p]) => p).filter((p) => !entry(p));

  return (
    <>
      <Head title="Religious Growth Tracker" text="Track daily prayers, Quran reading progress, spiritual habits, and consistency" button="Log Spiritual Activity" onClick={() => open("Habit")} />
      {editor}
      <div className="stats">
        <Stat icon="moon-stars" name="Daily Prayers" value={`${done.length} / 5 Completed Today`} note={left.length ? `${left.join(", ")} pending` : "All completed"} bar={done.length * 20} />
        <Stat icon="book" name="Quran Reading" value={quran ? `${quran.title} • Ayah ${quran.ayah}` : "Not started"} note={`${pages} pages this week`} />
        <Stat icon="check-circle" name="Spiritual Habits" value={`${ticked} / ${habits.length} Completed`} note="Today" />
        <Stat icon="calendar3" name="Prayer Consistency" value={`${rating}% Streak (${streak} Days)`} note="Last 7 days" />
      </div>
      <div className="gp">
        <div className="box">
          <h6>Daily Spiritual Tracker</h6>
          <h6><i className="bi bi-moon-stars" />Daily Prayer Tracker</h6>
          <div className="d-grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))" }}>
            {prayers.map(([p, icon]) => (
              <div className="box p-2" key={p}>
                <b><i className={`bi bi-${icon} accent me-1`} />{p}</b>
                <input type="time" className="form-control form-control-sm my-1" defaultValue={localStorage.getItem(`ptime-${p}`) || ""} onChange={(e) => localStorage.setItem(`ptime-${p}`, e.target.value)} />
                {entry(p) ? (
                  <>
                    <button className="tag Low border-0" onClick={() => mark(p, null)}>✓ Prayed</button>
                    <select className="form-select form-select-sm mt-1" value={entry(p).split("|")[1]} onChange={(e) => mark(p, e.target.value)}><option>Individual</option><option>Congregation</option><option>At Mosque</option></select>
                  </>
                ) : <button className="btn btn-sm btn-outline-secondary" onClick={() => mark(p, "Individual")}>Mark Completed</button>}
              </div>
            ))}
          </div>
          <h6 className="mt-3"><i className="bi bi-book" />Quran Reading Tracker</h6>
          {quran && <><div className="d-flex justify-content-between small"><b>{quran.title} • Ayah {quran.ayah} / {quran.total}</b><span>{percent}% of Surah completed</span></div><div className="bar my-2"><i style={{ width: `${percent}%` }} /></div><small>Pages Read Today: <b>{today.quranPages || 0}</b> • Juz completed: <b>{quran.juz || 0}</b></small></>}
          <div className="mt-2">
            <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => open("Quran", quran || {})}>+ Log Reading</button>
            <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => save({ quranPages: (today.quranPages || 0) + 1 })}>+ 1 Page</button>
            {quran && <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => update(quran._id, { juz: Math.min(30, (quran.juz || 0) + 1) })}>✓ Mark Juz Completed</button>}
            {quran && <button className="btn btn-sm btn-outline-secondary" onClick={() => create({ type: "Bookmark", title: quran.title, ayah: quran.ayah })}>Bookmark Surah</button>}
          </div>
          {of("Bookmark").map((b) => <div className="row-line small" key={b._id}><span className="grow">🔖 {b.title} • Ayah {b.ayah}</span>{actions(b)}</div>)}
          <Habits title="Daily Spiritual Habits Checklist" list={habits} update={update} actions={actions} add={() => open("Habit")} />
        </div>
        <div>
          <div className="box mb-3"><h6><i className="bi bi-bar-chart" />Weekly Prayer Consistency Chart</h6><Chart values={counts} max={5} unit="/5" /><small className="muted">Consistency rating: {rating}%</small></div>
          <Goals title="Spiritual Goals & Targets" list={of("Goal")} actions={actions} add={() => open("Goal")} />
          <div className="box"><h6><i className="bi bi-stars" />Inspirational Reflection</h6><p className="small m-0">💡 <b>Daily Tip:</b> Small good deeds done consistently matter. Take 5 minutes after Isha to reflect and plan tomorrow.</p></div>
        </div>
      </div>
    </>
  );
}
