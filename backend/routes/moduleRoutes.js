import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import models from "../models/modules.js";

const router = Router();
router.use(protect);
router.param("module", (req, res, next, name) => {
  if (!Object.hasOwn(models, name)) return res.status(404).json({ message: "Module not found" });
  req.Model = models[name];
  next();
});
const clean = ({ user, _id, ...data } = {}) => data; // user badalne ki ijazat nahi
const found = (res, doc) => (doc ? res.json(doc) : res.status(404).json({ message: "Record not found" }));

router.route("/:module")
  .get(async (req, res) => res.json(await req.Model.find({ user: req.userId }).sort({ createdAt: -1 })))
  .post(async (req, res) => res.status(201).json(await req.Model.create({ ...clean(req.body), user: req.userId })));
router.route("/:module/:id")
  .put(async (req, res) => found(res, await req.Model.findOneAndUpdate({ _id: req.params.id, user: req.userId }, clean(req.body), { returnDocument: "after", runValidators: true })))
  .delete(async (req, res) => found(res, await req.Model.findOneAndDelete({ _id: req.params.id, user: req.userId })));
export default router;
