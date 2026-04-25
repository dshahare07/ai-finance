import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import { buildCategoryBreakdown, buildMonthlySeries, getRiskLevel, sumAmounts } from "./analytics.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const aiScript = path.resolve(__dirname, "../../ai-model/predict.py");

function buildFallbackPrediction({ user, transactions, budgets, reminders, goals }) {
  const monthlySeries = buildMonthlySeries(transactions);
  const lastThree = monthlySeries.slice(-3);
  const averageExpense =
    lastThree.length > 0
      ? Math.round(lastThree.reduce((sum, item) => sum + item.expense, 0) / lastThree.length)
      : Math.round(sumAmounts(transactions.filter((item) => item.type === "expense")));
  const incomeBase =
    monthlySeries.at(-1)?.income || Number(user.monthlyIncome || 0) || averageExpense * 1.2;
  const categoryBreakdown = buildCategoryBreakdown(transactions)
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);
  const totalBudget = sumAmounts(budgets.map((item) => ({ amount: item.monthlyLimit })));
  const totalGoalNeed = goals.reduce(
    (total, goal) => total + Math.max(0, Number(goal.targetAmount) - Number(goal.savedAmount || 0)),
    0,
  );
  const pendingBills = sumAmounts(
    reminders
      .filter((item) => item.status !== "paid")
      .map((item) => ({ amount: item.amount || 0 })),
  );
  const predictedExpense = Math.round(averageExpense + pendingBills * 0.15 + totalGoalNeed * 0.02);
  const predictedSavings = Math.max(0, Math.round(incomeBase - predictedExpense));
  const riskLevel = getRiskLevel(predictedExpense, incomeBase);

  return {
    predictedExpense,
    predictedSavings,
    riskLevel,
    categoryPrediction: categoryBreakdown,
    message:
      categoryBreakdown[0]?.name
        ? `Your ${categoryBreakdown[0].name.toLowerCase()} spending may stay elevated next month.`
        : "Your spending trend is stable based on recent activity.",
    suggestions: [
      totalBudget > 0 ? "Keep category spending within your monthly budget limits." : "Set monthly budgets for your top spending categories.",
      categoryBreakdown[0]
        ? `Reduce ${categoryBreakdown[0].name.toLowerCase()} spending by 10-15% to improve savings.`
        : "Review recurring expenses and trim one non-essential cost.",
      pendingBills > 0
        ? "Clear pending bills earlier in the month to avoid financial pressure."
        : "Continue reserving a portion of income for emergency savings.",
    ],
  };
}

export function runPrediction(payload, pythonCmd = process.env.PYTHON_CMD || "python") {
  return new Promise((resolve) => {
    const child = spawn(pythonCmd, [aiScript], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", () => {
      resolve(buildFallbackPrediction(payload));
    });

    child.on("close", (code) => {
      if (code !== 0) {
        resolve(buildFallbackPrediction(payload));
        return;
      }

      try {
        resolve(JSON.parse(stdout));
      } catch {
        resolve(buildFallbackPrediction(payload));
      }
    });

    child.stdin.write(JSON.stringify(payload));
    child.stdin.end();
  });
}

export function buildAssistantReply(question, context) {
  const text = question.toLowerCase();
  const { dashboard } = context;
  const topCategory = dashboard.charts.expenseByCategory.sort((a, b) => b.value - a.value)[0];

  if (text.includes("save")) {
    return `You can save more by reducing ${topCategory?.name || "non-essential"} spending, keeping budget usage below 80%, and moving a fixed amount into your goals right after income is recorded.`;
  }

  if (text.includes("highest") || text.includes("category")) {
    return topCategory
      ? `${topCategory.name} is your highest spending category right now at ${topCategory.value.toFixed(2)}.`
      : "I need more expense data before identifying your top spending category.";
  }

  if (text.includes("overspending")) {
    return dashboard.cards.budgetUsedPercent > 80
      ? `Yes, you're close to or above your ideal budget threshold with ${dashboard.cards.budgetUsedPercent}% budget usage.`
      : `You're currently within a manageable spending range at ${dashboard.cards.budgetUsedPercent}% of your set budgets.`;
  }

  if (text.includes("next month") || text.includes("expected expense")) {
    const lastPrediction = context.predictions.at(-1);
    return lastPrediction
      ? `Your expected expense next month is ${lastPrediction.predictedExpense.toFixed(2)} with ${lastPrediction.riskLevel.toLowerCase()} risk.`
      : "Generate an AI prediction first and I'll use it to estimate next month.";
  }

  if (text.includes("balance")) {
    return `Your current remaining balance is ${dashboard.cards.remainingBalance.toFixed(2)}.`;
  }

  return "Track income consistently, review subscriptions monthly, keep bills paid on time, and align savings goals with a realistic monthly amount.";
}

export function runWhatIfScenario(payload, dashboard) {
  const foodReduction = Number(payload.foodReductionPercent || 0) / 100;
  const monthlySavingsBoost = Number(payload.monthlySavingsBoost || 0);
  const subscriptionReduction = Number(payload.subscriptionReduction || 0);
  const incomeIncrease = Number(payload.incomeIncreasePercent || 0) / 100;

  const foodSpend =
    dashboard.charts.expenseByCategory.find((item) => item.name === "Food")?.value || 0;
  const subscriptionSpend =
    dashboard.charts.expenseByCategory.find((item) => item.name === "Subscription")?.value || 0;

  const expenseReduction = foodSpend * foodReduction + subscriptionReduction + subscriptionSpend * 0.1;
  const improvedIncome = dashboard.cards.totalIncome * incomeIncrease;
  const newBalance =
    dashboard.cards.remainingBalance + expenseReduction + monthlySavingsBoost + improvedIncome;
  const futureSavingsProjection = Math.max(0, newBalance) * 12;
  const improvedScore = Math.min(
    100,
    dashboard.cards.financialHealthScore +
      Math.round(expenseReduction / 500) +
      Math.round(monthlySavingsBoost / 1000) +
      Math.round(improvedIncome / 1000),
  );

  return {
    estimatedSavings: Math.round(newBalance),
    improvedBalance: Math.round(newBalance),
    futureSavingsProjection: Math.round(futureSavingsProjection),
    improvedFinancialHealthScore: improvedScore,
    message: "Small category reductions compound into meaningful yearly savings.",
  };
}
