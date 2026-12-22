import { useItems, Head, Stat, fmt } from "../components/items";

const fields = {
  Skill: ["progress", "level", "tags"], Course: ["progress", "note", "status"], Project: ["tags", "progress", "status", "priority"],
  Application: ["status", "due", "note"], Target: ["note"],
  labels: { progress: ["Progress %", "number"], level: ["Level", ["Beginner", "Intermediate", "Advanced"]], tags: ["Tech (comma separated)", "text"], note: ["Note", "text"], priority: ["Priority", ["High", "Medium", "Low"]], due: ["Date", "date"], status: ["Status", ["Planned", "Active", "Applied", "Interview", "Offer", "Completed"]] },
};

export default function Career() {
  const { of, open, actions, editor } = useItems("career", fields);
  const [skills, courses, projects, apps, targets] = ["Skill", "Course", "Project", "Application", "Target"].map((t) => of(t));
  const done = (c) => c.progress >= 100 || c.status === "Completed";
  const mastered = skills.filter(done).length;
  const average = skills.length ? Math.round(skills.reduce((t, s) => t + (s.progress || 0), 0) / skills.length) : 0;
  const bar = (p) => <div className="bar"><i style={{ width: `${p || 0}%` }} /></div>;
  const add = (type, text) => <button className="btn btn-sm btn-link px-0" onClick={() => open(type)}>+ {text}</button>;
  const side = (icon, title, list, type, text, right) => (
    <div className="box mb-3">
      <h6><i className={`bi bi-${icon}`} />{title}</h6>
      {list.map((i) => <div className="row-line small" key={i._id}><span className="grow"><b>{i.title}</b><br /><span className="muted">{i.note}</span></span><span>{right(i)}</span>{actions(i)}</div>)}
      {add(type, text)}
    </div>
  );

  return (
    <>
      <Head title="Career & Professional Growth" text="Track skill development, certifications, personal projects, and job/internship applications" button="Add New Item" onClick={() => open("Skill")} />
      {editor}
      <div className="stats">
        <Stat icon="stars" name="Skills Learned" value={`${skills.length} Skills`} note={`${skills.length - mastered} In-Progress • ${mastered} Mastered`} bar={average} />
        <Stat icon="award" name="Certifications" value={`${courses.filter(done).length} Completed`} note={`${courses.filter((c) => !done(c)).length} Active Courses`} />
        <Stat icon="folder" name="Projects Built" value={`${projects.length} Portfolio Projects`} note={`Next milestone: ${projects.find((p) => !done(p))?.title || "-"}`} />
        <Stat icon="calendar3" name="Applications Tracker" value={`${apps.length} Applied`} note={`${apps.filter((a) => a.status === "Interview").length} Interviews • ${apps.filter((a) => a.status === "Offer").length} Offers`} />
      </div>
      <div className="gp">
        <div className="box">
          <h6>Skills & Project Development</h6>
          <h6><i className="bi bi-gear" />Skills Inventory & Progress</h6>
          <div className="g3">
            {skills.map((s) => (
              <div className="box" key={s._id}><b>{s.title}</b><div className="text-end small">{s.progress || 0}%</div>{bar(s.progress)}
                <div className="my-2">{(s.tags || "").split(",").filter(Boolean).map((t) => <span className="tag me-1" key={t}>{t.trim()}</span>)}</div>
                <small className="muted">Level: {s.level || "-"}</small> {actions(s)}</div>
            ))}
          </div>
          {add("Skill", "Add Skill")}
          <h6 className="mt-3"><i className="bi bi-folder" />Personal Portfolio Projects</h6>
          <div className="table-responsive">
            <table className="table align-middle small">
              <thead><tr><th>Project</th><th>Tech</th><th>Progress</th><th>Status</th><th>Priority</th><th /></tr></thead>
              <tbody>{projects.map((p) => <tr key={p._id}><td>{p.title}</td><td>{p.tags}</td><td>{p.progress || 0}%</td><td><span className={`tag ${done(p) ? "Low" : ""}`}>{p.status}</span></td><td><span className={`tag ${p.priority}`}>{p.priority}</span></td><td>{actions(p)}</td></tr>)}</tbody>
            </table>
          </div>
          {add("Project", "Add Project")}
        </div>
        <div>
          {side("mortarboard", "Active Courses & Certifications", courses, "Course", "Add Course", (c) => `${c.progress || 0}%`)}
          {side("file-earmark-person", "Applications & Interviews", apps, "Application", "Add Application", (a) => <>{a.status}<br /><small>{fmt(a.due)}</small></>)}
          {side("bullseye", "Monthly Career Targets", targets, "Target", "Add Target", () => "")}
        </div>
      </div>
    </>
  );
}
