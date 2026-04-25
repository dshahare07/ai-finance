import { buildDashboardData, calculateBudgetUsage } from "../utils/analytics.js";
import { buildAssistantReply, runPrediction, runWhatIfScenario } from "../utils/aiBridge.js";
import { insertRecord, readCollection } from "../utils/fileDb.js";

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

async function getAiContext(user) {
  const [transactions, budgets, goals, reminders, predictions] = await Promise.all([
    readCollection("transactions"),
    readCollection("budgets"),
    readCollection("goals"),
    readCollection("reminders"),
    readCollection("predictions"),
  ]);

  const userTransactions = transactions.filter((item) => item.userId === user.id);
  const userBudgets = calculateBudgetUsage(
    budgets.filter((item) => item.userId === user.id),
    userTransactions,
    getCurrentMonthKey(),
  );
  const userGoals = goals.filter((item) => item.userId === user.id);
  const userReminders = reminders.filter((item) => item.userId === user.id);
  const userPredictions = predictions.filter((item) => item.userId === user.id);
  const dashboard = buildDashboardData({
    user,
    transactions: userTransactions,
    budgets: userBudgets,
    goals: userGoals,
    reminders: userReminders,
    predictions: userPredictions,
  });

  return {
    userTransactions,
    userBudgets,
    userGoals,
    userReminders,
    userPredictions,
    dashboard,
  };
}

export async function predictExpense(req, res) {
  const context = await getAiContext(req.user);
  const prediction = await runPrediction({
    user: req.user,
    transactions: context.userTransactions,
    budgets: context.userBudgets,
    reminders: context.userReminders,
    goals: context.userGoals,
  });

  const record = await insertRecord("predictions", {
    userId: req.user.id,
    month: req.body.month || getCurrentMonthKey(),
    ...prediction,
  });

  return res.json(record);
}

export async function listPredictions(req, res) {
  const predictions = await readCollection("predictions");
  return res.json(
    predictions
      .filter((item) => item.userId === req.user.id)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
  );
}

export async function assistant(req, res) {
  const context = await getAiContext(req.user);
  const answer = buildAssistantReply(req.body.question || "", {
    dashboard: context.dashboard,
    predictions: context.userPredictions,
  });

  return res.json({
    answer,
    timestamp: new Date().toISOString(),
  });
}

export async function whatIf(req, res) {
  const context = await getAiContext(req.user);
  return res.json(runWhatIfScenario(req.body, context.dashboard));
}
