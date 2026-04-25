import { buildDashboardData, calculateBudgetUsage } from "../utils/analytics.js";
import { readCollection } from "../utils/fileDb.js";

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export async function getDashboard(req, res) {
  const [transactions, budgets, goals, reminders, predictions] = await Promise.all([
    readCollection("transactions"),
    readCollection("budgets"),
    readCollection("goals"),
    readCollection("reminders"),
    readCollection("predictions"),
  ]);

  const userTransactions = transactions.filter((item) => item.userId === req.user.id);
  const monthKey = getCurrentMonthKey();
  const userBudgets = calculateBudgetUsage(
    budgets.filter((item) => item.userId === req.user.id),
    userTransactions,
    monthKey,
  );
  const userGoals = goals.filter((item) => item.userId === req.user.id).map((goal) => ({
    ...goal,
    status:
      Number(goal.savedAmount || 0) >= Number(goal.targetAmount || 0) ? "completed" : "active",
  }));
  const userReminders = reminders.filter((item) => item.userId === req.user.id);
  const userPredictions = predictions.filter((item) => item.userId === req.user.id);

  const dashboard = buildDashboardData({
    user: req.user,
    transactions: userTransactions,
    budgets: userBudgets,
    goals: userGoals,
    reminders: userReminders,
    predictions: userPredictions,
  });

  return res.json(dashboard);
}
