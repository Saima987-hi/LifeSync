import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import Task from "../models/Task.js";

const router = Router();
router.use(protect);

const ask = async (prompt, json) => {
  const { GEMINI_API_KEY: key, GEMINI_MODEL: model = "gemini-3.8-flash" } = process.env;
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], ...(json && { generationConfig: { responseMimeType: "application/json" } }) }),
    signal: AbortSignal.timeout(60000),
  });
  if (!r.ok) throw new Error(`Gemini ${r.status}: ${await r.text()}`);
  const data = await r.json();
  return data.candidates[0].content.parts.map((p) => p.text || "").join("");
};
const fail = (res, e) => { console.error(e.message); res.status(503).json({ message: "AI is unavailable. Please try again later." }); };

router.post("/plan", async (req, res) => {
  const { goal, hours } = req.body ?? {};
  if (typeof goal !== "string" || !goal.trim()) return res.status(400).json({ message: "Enter a goal" });
  try {
    const text = await ask(`Today is ${new Date().toDateString()}. Goal: ${goal.slice(0, 500)}. Free hours per week: ${Number(hours) || 7}.
Make a realistic 7 day plan. Reply only with a JSON array of at most 7 objects: {"title": string, "priority": "High"|"Medium"|"Low", "due": ISO date}.`, true);
    res.json(JSON.parse(text));
  } catch (e) { fail(res, e); }
});

router.post("/insights", async (req, res) => {
  const tasks = await Task.find({ user: req.userId });
  if (!tasks.length) return res.status(400).json({ message: "Add some tasks first" });
  const stats = tasks.map((t) => `${t.category}, ${t.priority}, ${t.done ? "done" : "pending"}`).join("; ");
  try {
    res.json({ text: await ask(`Using only this task data, give short plain-text advice: what is going well, what needs attention, next steps. Do not invent progress. Data: ${stats}`) });
  } catch (e) { fail(res, e); }
});
router.post("/chat", async (req, res) => {
  const { message } = req.body ?? {};
  if (typeof message !== "string" || !message.trim()) return res.status(400).json({ message: "Enter a message" });
  try { res.json({ text: await ask("You are a life planning assistant. Reply briefly in plain English. " + message.slice(0, 1000)) }); }
  catch (e) { fail(res, e); }
});
export default router;
