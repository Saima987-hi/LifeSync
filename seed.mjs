const API = "http://localhost:5000/api";
const [email, password] = process.argv.slice(2);
const call = async (path, body, token) => {
  const r = await fetch(API + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.message);
  return data;
};
const { token } = await call("/auth/login", { email, password });
const add = async (module, type, list) => {
  const old = await call(`/modules/${module}`, null, token);
  for (const item of list)
    if (!old.some((o) => o.type === type && o.title === item.title)) await call(`/modules/${module}`, { type, ...item }, token);
  console.log("Added", module, type);
};
const A = (type, list) => add("academic", type, list);
const C = (type, list) => add("career", type, list);

await A("Semester", [{ title: "BSCS - Semester 5", gpa: 3.72, target: 3.8, progress: 72, hours: 3 }]);
await A("Subject", [
  { title: "CS-300: Full Stack Web Dev Lab", subject: "CS-300", credits: 4, attendance: 92, grade: "A" },
  { title: "CS-302: Operating Systems", subject: "CS-302", credits: 3, attendance: 88, grade: "A-" },
  { title: "CS-304: Database Systems", subject: "CS-304", credits: 3, attendance: 95, grade: "A" }]);
await A("Assignment", [
  { title: "Assignment 3: MERN CRUD Implementation", subject: "CS-300", due: "2026-12-25", priority: "High", status: "In Progress" },
  { title: "Term Project: Schema Design & ER Diagram", subject: "CS-304", due: "2027-01-03", priority: "Medium", status: "Pending" },
  { title: "Lab Report 8: Socket Programming", subject: "CS-302", due: "2027-01-06", priority: "Low", status: "Completed" }]);
await A("Quiz", [{ title: "Quiz 4: OS Memory Management", subject: "CS-302", due: "2026-12-27", priority: "High", status: "Scheduled" }]);
await A("Note", [
  { title: "MERN Stack Setup Checklist", note: "Markdown" },
  { title: "OS Virtual Memory Cheatsheet", note: "PDF summary" },
  { title: "Database Indexing & Normalization Summary", note: "Note" }]);
await A("Session", [2.5, 3, 2, 4, 1.5, 3.5, 2].map((hours, i) => ({ title: `Study day ${i + 1}`, hours, due: new Date(Date.now() - (6 - i) * 86400000).toISOString() })));

await C("Skill", [
  { title: "Full-Stack Development (MERN)", progress: 85, level: "Intermediate", tags: "React, Node.js, Express, MongoDB" },
  { title: "Data Structures & Algorithms", progress: 65, level: "Intermediate", tags: "LeetCode, Trees, Graphs" },
  { title: "Cloud & DevOps", progress: 40, level: "Beginner", tags: "Docker, Git, AWS Basic" }]);
await C("Project", [
  { title: "LifeSync - Life Management App", tags: "React, Node, Express, MongoDB", progress: 75, status: "Active", priority: "High" },
  { title: "E-Commerce Microservices", tags: "Node.js, Docker, Redis", progress: 100, status: "Completed", priority: "Medium" },
  { title: "AI Text Summarizer", tags: "Python, React, OpenAI API", progress: 100, status: "Completed", priority: "Medium" },
  { title: "Portfolio Website v2", tags: "React, Tailwind CSS", progress: 40, status: "Planned", priority: "Low" }]);
await C("Course", [
  { title: "React - The Complete Guide (Udemy)", progress: 82, note: "8.5 hrs left" },
  { title: "MongoDB Developer Certification", progress: 45, note: "Exam Jan 15" },
  { title: "Node.js Microservices Course", progress: 15, note: "Just started" }]);
await C("Application", [
  { title: "Software Engineer Intern - TechCorp", status: "Interview", due: "2026-12-28", note: "Interview Scheduled" },
  { title: "Full-Stack Intern - DevStudio", status: "Applied", due: "2026-12-18", note: "Under Review" },
  { title: "MERN Developer - Innovate Labs", status: "Interview", note: "Phone Screen Completed" }]);
await C("Target", [
  { title: "Complete 10 LeetCode problems", note: "8/10" },
  { title: "Finish LifeSync Backend APIs", note: "100% Complete" },
  { title: "Update LinkedIn & Resume", note: "Pending" }]);
console.log("Done. Refresh the browser.");