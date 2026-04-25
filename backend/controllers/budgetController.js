import { calculateBudgetUsage } from "../utils/analytics.js";
import { findById, insertRecord, readCollection, removeRecord, updateRecord } from "../utils/fileDb.js";
import { validateBudget } from "../models/validators.js";

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

async function getUserBudgetState(userId) {
  const [budgets, transactions] = await Promise.all([
    readCollection("budgets"),
    readCollection("transactions"),
  ]);

  return calculateBudgetUsage(
    budgets.filter((item) => item.userId === userId),
    transactions.filter((item) => item.userId === userId),
    getCurrentMonthKey(),
  );
}

export async function createBudget(req, res) {
  const payload = {
    userId: req.user.id,
    category: req.body.category,
    monthlyLimit: Number(req.body.monthlyLimit),
    usedAmount: 0,
    month: req.body.month,
  };
  const errors = validateBudget(payload);

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const budget = await insertRecord("budgets", payload);
  return res.status(201).json(budget);
}

export async function listBudgets(req, res) {
  return res.json(await getUserBudgetState(req.user.id));
}

export async function updateBudget(req, res) {
  const current = await findById("budgets", req.params.id);
  if (!current || current.userId !== req.user.id) {
    return res.status(404).json({ message: "Budget not found." });
  }

  const payload = {
    ...current,
    category: req.body.category ?? current.category,
    monthlyLimit:
      req.body.monthlyLimit !== undefined ? Number(req.body.monthlyLimit) : current.monthlyLimit,
    month: req.body.month ?? current.month,
  };
  const errors = validateBudget(payload);

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const updated = await updateRecord("budgets", req.params.id, payload);
  return res.json(updated);
}

export async function deleteBudget(req, res) {
  const current = await findById("budgets", req.params.id);
  if (!current || current.userId !== req.user.id) {
    return res.status(404).json({ message: "Budget not found." });
  }

  await removeRecord("budgets", req.params.id);
  return res.json({ message: "Budget deleted successfully." });
}
