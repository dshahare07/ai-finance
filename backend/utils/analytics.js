import { EXPENSE_CATEGORIES } from "../models/constants.js";

function formatMonthKey(dateString) {
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatDayKey(dateString) {
  const date = new Date(dateString);
  return `${String(date.getDate()).padStart(2, "0")} ${date.toLocaleDateString("en-US", {
    month: "short",
  })}`;
}

export function sumAmounts(items) {
  return items.reduce((total, item) => total + Number(item.amount || 0), 0);
}

export function getRiskLevel(totalExpense, totalIncome) {
  if (!totalIncome) return "High";
  const ratio = totalExpense / totalIncome;
  if (ratio <= 0.6) return "Low";
  if (ratio <= 0.85) return "Medium";
  return "High";
}

export function calculateFinancialHealthScore({
  income,
  expense,
  budgetUsedPercent,
  unpaidBills,
  goalCompletionPercent,
}) {
  const savingsRate = income > 0 ? Math.max(0, Math.min(1, (income - expense) / income)) : 0;
  const budgetControl = budgetUsedPercent <= 100 ? 1 - budgetUsedPercent / 100 : 0;
  const expenseRatio = income > 0 ? Math.max(0, 1 - expense / income) : 0;
  const billScore = unpaidBills === 0 ? 1 : Math.max(0, 1 - unpaidBills / 5);
  const goalScore = Math.max(0, Math.min(1, goalCompletionPercent / 100));

  return Math.round(
    savingsRate * 30 +
      budgetControl * 25 +
      expenseRatio * 25 +
      billScore * 10 +
      goalScore * 10,
  );
}

export function buildCategoryBreakdown(transactions) {
  const expenses = transactions.filter((item) => item.type === "expense");
  const map = new Map();

  for (const category of EXPENSE_CATEGORIES) {
    map.set(category, 0);
  }

  expenses.forEach((item) => {
    map.set(item.category, (map.get(item.category) || 0) + Number(item.amount || 0));
  });

  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .filter((item) => item.value > 0);
}

export function buildMonthlySeries(transactions) {
  const months = new Map();

  transactions.forEach((item) => {
    const key = formatMonthKey(item.date);
    if (!months.has(key)) {
      months.set(key, { month: key, income: 0, expense: 0 });
    }
    months.get(key)[item.type] += Number(item.amount || 0);
  });

  return [...months.values()].sort((a, b) => a.month.localeCompare(b.month));
}

export function buildDailyTrend(transactions) {
  const days = new Map();

  transactions
    .filter((item) => item.type === "expense")
    .forEach((item) => {
      const key = formatDayKey(item.date);
      days.set(key, (days.get(key) || 0) + Number(item.amount || 0));
    });

  return [...days.entries()].map(([day, amount]) => ({ day, amount }));
}

export function buildSavingsProgress(goals) {
  return goals.map((goal) => ({
    goalName: goal.goalName,
    savedAmount: Number(goal.savedAmount || 0),
    targetAmount: Number(goal.targetAmount || 0),
    progress: Math.min(
      100,
      Math.round((Number(goal.savedAmount || 0) / Number(goal.targetAmount || 1)) * 100),
    ),
  }));
}

export function calculateBudgetUsage(budgets, transactions, monthKey) {
  return budgets.map((budget) => {
    const usedAmount = sumAmounts(
      transactions.filter(
        (item) =>
          item.type === "expense" &&
          item.category === budget.category &&
          formatMonthKey(item.date) === budget.month,
      ),
    );

    return {
      ...budget,
      usedAmount,
      remainingAmount: Math.max(0, Number(budget.monthlyLimit) - usedAmount),
      usedPercent: Number(budget.monthlyLimit)
        ? Math.round((usedAmount / Number(budget.monthlyLimit)) * 100)
        : 0,
      isCurrentMonth: budget.month === monthKey,
    };
  });
}

export function getUpcomingReminders(reminders) {
  const now = new Date();

  return reminders
    .map((item) => {
      const dueDate = new Date(item.dueDate);
      const isPaid = item.status === "paid";
      const isOverdue = !isPaid && dueDate < now;

      return {
        ...item,
        status: isPaid ? "paid" : isOverdue ? "overdue" : "pending",
      };
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
}

export function detectSubscriptions(transactions) {
  const explicitRecurring = transactions
    .filter((item) => item.type === "expense" && item.isRecurring)
    .map((item) => ({
      label: item.note || item.category,
      amount: Number(item.amount),
      occurrences: 1,
      category: item.category,
      lastChargedAt: item.date,
      recurringFrequency: item.recurringFrequency || "Monthly",
      source: "Marked recurring",
    }));

  const expenseGroups = new Map();

  transactions
    .filter((item) => item.type === "expense")
    .forEach((item) => {
      const key = `${item.note || item.category}-${item.amount}`;
      const group = expenseGroups.get(key) || [];
      group.push(item);
      expenseGroups.set(key, group);
    });

  const detectedPatterns = [...expenseGroups.values()]
    .filter((items) => items.length >= 2)
    .map((items) => ({
      label: items[0].note || items[0].category,
      amount: Number(items[0].amount),
      occurrences: items.length,
      category: items[0].category,
      lastChargedAt: items.sort((a, b) => new Date(b.date) - new Date(a.date))[0].date,
      recurringFrequency: items[0].recurringFrequency || "Monthly",
      source: "Detected pattern",
    }));

  const detectedKeys = new Set(
    detectedPatterns.map((item) => `${item.label}-${item.amount}`),
  );

  return detectedPatterns.concat(
    explicitRecurring.filter((item) => !detectedKeys.has(`${item.label}-${item.amount}`)),
  );
}

export function buildDashboardData({
  user,
  transactions,
  budgets,
  goals,
  reminders,
  predictions,
}) {
  const incomeTransactions = transactions.filter((item) => item.type === "income");
  const expenseTransactions = transactions.filter((item) => item.type === "expense");
  const totalIncome = sumAmounts(incomeTransactions);
  const totalExpense = sumAmounts(expenseTransactions);
  const remainingBalance = totalIncome - totalExpense;
  const monthlyBudget = sumAmounts(budgets.map((item) => ({ amount: item.monthlyLimit })));
  const usedBudget = sumAmounts(budgets.map((item) => ({ amount: item.usedAmount || 0 })));
  const budgetUsedPercent = monthlyBudget ? Math.round((usedBudget / monthlyBudget) * 100) : 0;
  const goalCompletionPercent = goals.length
    ? Math.round(
        goals.reduce(
          (total, goal) => total + Math.min(100, (goal.savedAmount / goal.targetAmount) * 100),
          0,
        ) / goals.length,
      )
    : 0;
  const normalizedReminders = getUpcomingReminders(reminders);
  const unpaidBills = normalizedReminders.filter((item) => item.status !== "paid").length;
  const financialHealthScore = calculateFinancialHealthScore({
    income: totalIncome || Number(user.monthlyIncome || 0),
    expense: totalExpense,
    budgetUsedPercent,
    unpaidBills,
    goalCompletionPercent,
  });

  return {
    cards: {
      totalIncome,
      totalExpense,
      remainingBalance,
      monthlySavings: remainingBalance,
      budgetUsedPercent,
      financialHealthScore,
      riskLevel: getRiskLevel(totalExpense, totalIncome || Number(user.monthlyIncome || 0)),
    },
    charts: {
      expenseByCategory: buildCategoryBreakdown(transactions),
      monthlyIncomeExpense: buildMonthlySeries(transactions),
      dailySpendingTrend: buildDailyTrend(transactions),
      savingsProgress: buildSavingsProgress(goals),
      predictionChart: predictions
        .slice(-6)
        .map((item) => ({
          month: item.month,
          predictedExpense: item.predictedExpense,
          predictedSavings: item.predictedSavings,
        })),
    },
    sections: {
      budgets,
      goals,
      reminders: normalizedReminders.slice(0, 6),
      subscriptions: detectSubscriptions(transactions),
    },
  };
}
