import { findById, insertRecord, readCollection, removeRecord, updateRecord } from "../utils/fileDb.js";
import { validateGoal } from "../models/validators.js";

export async function createGoal(req, res) {
  const payload = {
    userId: req.user.id,
    goalName: req.body.goalName,
    targetAmount: Number(req.body.targetAmount),
    savedAmount: Number(req.body.savedAmount || 0),
    deadline: req.body.deadline || "",
    status: "active",
  };
  const errors = validateGoal(payload);

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const goal = await insertRecord("goals", payload);
  return res.status(201).json(goal);
}

export async function listGoals(req, res) {
  const goals = await readCollection("goals");
  const userGoals = goals
    .filter((item) => item.userId === req.user.id)
    .map((goal) => ({
      ...goal,
      status:
        Number(goal.savedAmount || 0) >= Number(goal.targetAmount || 0) ? "completed" : "active",
      progress: Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100)),
    }));

  return res.json(userGoals);
}

export async function updateGoal(req, res) {
  const current = await findById("goals", req.params.id);
  if (!current || current.userId !== req.user.id) {
    return res.status(404).json({ message: "Goal not found." });
  }

  const nextSavedAmount =
    req.body.addSavedAmount !== undefined
      ? Number(current.savedAmount || 0) + Number(req.body.addSavedAmount || 0)
      : req.body.savedAmount !== undefined
        ? Number(req.body.savedAmount)
        : Number(current.savedAmount || 0);

  const payload = {
    ...current,
    goalName: req.body.goalName ?? current.goalName,
    targetAmount:
      req.body.targetAmount !== undefined ? Number(req.body.targetAmount) : current.targetAmount,
    savedAmount: nextSavedAmount,
    deadline: req.body.deadline ?? current.deadline,
    status: nextSavedAmount >= Number(current.targetAmount) ? "completed" : "active",
  };
  const errors = validateGoal(payload);

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const updated = await updateRecord("goals", req.params.id, payload);
  return res.json(updated);
}

export async function deleteGoal(req, res) {
  const current = await findById("goals", req.params.id);
  if (!current || current.userId !== req.user.id) {
    return res.status(404).json({ message: "Goal not found." });
  }

  await removeRecord("goals", req.params.id);
  return res.json({ message: "Goal deleted successfully." });
}
