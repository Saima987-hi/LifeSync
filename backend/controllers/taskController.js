import Task from "../models/Task.js";

// sirf allowed fields lo, taake koi "user" change na kar sake
const pick = (body = {}) => {
  const data = {};
  for (const key of ["title", "category", "priority", "due", "done"])
    if (body[key] !== undefined) data[key] = body[key];
  if (data.done !== undefined) data.completedAt = data.done ? new Date() : null;
  return data;
};

export const getTasks = async (req, res) =>
  res.json(await Task.find({ user: req.userId }).sort({ due: 1, createdAt: -1 }));

export const createTask = async (req, res) =>
  res.status(201).json(await Task.create({ ...pick(req.body), user: req.userId }));

export const updateTask = async (req, res) => {
  const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.userId },
    pick(req.body), { returnDocument: "after", runValidators: true });
  if (!task) return res.status(404).json({ message: "Task nahi mila" });
  res.json(task);
};

export const deleteTask = async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: "Task nahi mila" });
  res.json({ message: "Deleted" });
};
