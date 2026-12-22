import { useEffect, useState } from "react";
import { useItems, Head, Stat, fmt } from "../components/items";

const fields = {
  Semester: ["gpa", "target", "progress", "hours"], Subject: ["subject", "credits", "attendance", "grade"],
  Assignment: ["subject", "due", "priority", "status"], Quiz: ["subject", "due", "priority", "status"], Exam: ["subject", "due", "priority", "status"],
  Session: ["hours", "due"], Note: ["note"],
  labels: { subject: ["Course code", "text"], credits: ["Credits", "number"], attendance: ["Attendance %", "number"], grade: ["Grade", "text"], gpa: ["Current GPA", "number"], target: ["Target GPA", "number"], progress: ["Progress %", "number"], hours: ["Hours", "number"], due: ["Date", "date"], priority: ["Priority", ["High", "Medium", "Low"]], status: ["Status", ["Pending", "Scheduled", "In Progress", "Completed"]], note: ["Details / link", "text"] },
};
const day = (d) => new Date(d).toDateString();

export default function Academic() {
  const { of, open, actions, editor, update, create } = useItems("academic", fields);
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [topic, setTopic] = useState("");
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const semester = of("Semester")[0];
  const subjects = of("Subject");
  const work = of("Assignment", "Quiz", "Exam").sort((a, b) => String(a.due).localeCompare(String(b.due)));
  const pending = work.filter((w) => w.status !== "Completed");
  const days = (d) => Math.ceil((new Date(d) - Date.now()) / 86400000);
  const next = pending.find((w) => w.due && days(w.due) >= 0);
  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const date = new Date(Date.now() - n * 86400000);
    return { name: date.toLocaleDateString("en-US", { weekday: "short" }), hours: of("Session").filter((s) => s.due && day(s.due) === day(date)).reduce((t, s) => t + (s.hours || 0), 0) };
  });
  const total = week.reduce((t, d) => t + d.hours, 0);
  const max = Math.max(1, ...week.map((d) => d.hours));
  const end = async () => {
    setRunning(false);
    if (sec < 60) return setSec(0);
    if (await create({ type: "Session", title: topic || "Study session", hours: Number((sec / 3600).toFixed(2)), due: new Date().toISOString() })) setSec(0);
  };
  const clock = [sec / 3600, (sec / 60) % 60, sec % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");

  return (
    <>
      <Head title="Academic & Study Life" text="Manage semester, subjects, upcoming assignments, exams, and study hours" button="Add Subject / Resource" onClick={() => open("Subject")} />
      {editor}
      <div className="stats">
        <div onClick={() => !semester && open("Semester")}>
          <Stat icon="activity" name="Semester Progress" value={semester?.title || "Set semester"} note={semester ? <>Current GPA: {semester.gpa ?? "-"} • Target: {semester.target ?? "-"} {actions(semester)}</> : "Click to add"} bar={semester?.progress || 0} />
        </div>
        <Stat icon="book" name="Active Subjects" value={`${subjects.length} Registered`} note={`${subjects.reduce((t, s) => t + (s.credits || 0), 0)} Total Credits`} />
        <Stat icon="check2-square" name="Pending Deliverables" value={`${pending.filter((w) => w.type === "Assignment").length} Assignments • ${pending.filter((w) => w.type === "Quiz").length} Quiz`} note={next ? `Next deadline in ${days(next.due)} days` : "No upcoming deadline"} />
        <Stat icon="calendar3" name="Study Hours Tracker" value={`${total.toFixed(1)} hrs this week`} note={`Daily Avg: ${(total / 7).toFixed(1)} hrs • Target: ${semester?.hours ?? 3} hrs`} />
      </div>
      <div className="gp">
        <div className="box">
          <h6>Courses & Academic Deadlines</h6>
          <h6><i className="bi bi-book" />Current Semester Subjects</h6>
          {!subjects.length && <p className="muted">No subjects yet.</p>}
          <div className="g3 mb-3">
            {subjects.map((s) => (
              <div className="box" key={s._id}><span className="tag">{s.subject}</span><br /><b>{s.title}</b><br /><small className="muted">{s.credits ?? 0} Credits<br />Attendance: {s.attendance ?? 0}%<br />Grade: {s.grade || "-"}</small><br />{actions(s)}</div>
            ))}
          </div>
          <h6><i className="bi bi-file-earmark-text" />Upcoming Assignments & Exams</h6>
          <div className="table-responsive">
            <table className="table align-middle small">
              <thead><tr><th>Assignment</th><th>Subject</th><th>Due</th><th>Priority</th><th>Status</th><th /></tr></thead>
              <tbody>
                {work.map((w) => (
                  <tr key={w._id}><td>{w.title}</td><td><span className="tag">{w.subject}</span></td><td>{fmt(w.due)}</td><td><span className={`tag ${w.priority}`}>{w.priority}</span></td><td><span className={`tag ${w.status === "Completed" ? "Low" : ""}`}>{w.status || "Pending"}</span></td>
                    <td className="text-end">{w.status !== "Completed" && <button className="btn btn-sm btn-outline-secondary" onClick={() => update(w._id, { status: "Completed" })}>Submit</button>}{actions(w)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          {["Assignment", "Quiz", "Exam"].map((t) => <button key={t} className="btn btn-sm btn-outline-secondary me-2" onClick={() => open(t)}>+ {t}</button>)}
        </div>
        <div>
          <div className="box mb-3 text-center">
            <h6 className="text-start"><i className="bi bi-stopwatch" />Study Session Timer & Tracker</h6>
            <h2 className="fw-bold">{clock}</h2>
            <input className="form-control form-control-sm mb-2" placeholder="What are you studying?" value={topic} onChange={(e) => setTopic(e.target.value)} />
            <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => setRunning(!running)}>{running ? "Pause" : "Start"}</button>
            <button className="btn btn-sm btn-outline-danger me-1" onClick={end}>End Session</button>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => open("Session", { due: new Date().toISOString() })}>+ Log Hours</button>
            <p className="small muted mt-2 mb-0">Target today: {semester?.hours ?? 3}h ({week[6].hours.toFixed(1)}h completed)</p>
          </div>
          <div className="box mb-3">
            <h6><i className="bi bi-file-text" />Quick Study Notes & Resources</h6>
            {of("Note").map((n) => <div className="row-line" key={n._id}><span className="grow">{n.title}<br /><small className="muted">{n.note}</small></span>{actions(n)}</div>)}
            <button className="btn btn-sm btn-outline-secondary w-100 mt-2" onClick={() => open("Note")}>+ New Quick Note</button>
          </div>
          <div className="box">
            <h6><i className="bi bi-clock" />Study Hours (Weekly Analytics)</h6>
            <div className="d-flex align-items-end gap-2 text-center small">
              {week.map((d) => <div className="flex-fill" key={d.name}>{d.hours.toFixed(1)}h<div style={{ height: (d.hours / max) * 70 + 3, background: "#6366f1", borderRadius: 4 }} />{d.name}</div>)}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
