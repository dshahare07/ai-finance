import {
  EXPENSE_CATEGORIES,
  GOAL_STATUS,
  INCOME_CATEGORIES,
  PAYMENT_MODES,
  RECURRING_FREQUENCIES,
  REMINDER_STATUS,
  REMINDER_TYPES,
} from "./constants.js";

function requireString(value, field, errors) {
  if (!value || typeof value !== "string" || !value.trim()) {
    errors.push(`${field} is required.`);
  }
}

function requirePositiveNumber(value, field, errors) {
  if (typeof value !== "number" || Number.isNaN(value) || value <= 0) {
    errors.push(`${field} must be a positive number.`);
  }
}

export function validateUser(payload, { isProfile = false } = {}) {
  const errors = [];

  if (!isProfile) {
    requireString(payload.name, "Name", errors);
    requireString(payload.email, "Email", errors);
    requireString(payload.password, "Password", errors);
  }

  if (payload.password && payload.password.length < 6) {
    errors.push("Password must be at least 6 characters.");
  }

  if (payload.monthlyIncome !== undefined) {
    requirePositiveNumber(Number(payload.monthlyIncome), "Monthly income", errors);
  }

  return errors;
}

export function validateTransaction(payload) {
  const errors = [];
  requireString(payload.type, "Type", errors);
  requireString(payload.category, "Category", errors);
  requirePositiveNumber(Number(payload.amount), "Amount", errors);
  requireString(payload.date, "Date", errors);

  const allowedCategories =
    payload.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  if (payload.type && !["income", "expense"].includes(payload.type)) {
    errors.push("Type must be income or expense.");
  }

  if (payload.category && allowedCategories && !allowedCategories.includes(payload.category)) {
    errors.push("Invalid category.");
  }

  if (payload.paymentMode && !PAYMENT_MODES.includes(payload.paymentMode)) {
    errors.push("Invalid payment mode.");
  }

  if (payload.isRecurring !== undefined && typeof payload.isRecurring !== "boolean") {
    errors.push("Recurring flag must be true or false.");
  }

  if (payload.type === "income" && payload.isRecurring) {
    errors.push("Recurring flag is supported only for expenses.");
  }

  if (payload.isRecurring && payload.recurringFrequency && !RECURRING_FREQUENCIES.includes(payload.recurringFrequency)) {
    errors.push("Invalid recurring frequency.");
  }

  return errors;
}

export function validateBudget(payload) {
  const errors = [];
  requireString(payload.category, "Category", errors);
  requirePositiveNumber(Number(payload.monthlyLimit), "Monthly limit", errors);
  requireString(payload.month, "Month", errors);

  if (payload.category && !EXPENSE_CATEGORIES.includes(payload.category)) {
    errors.push("Invalid budget category.");
  }

  return errors;
}

export function validateGoal(payload) {
  const errors = [];
  requireString(payload.goalName, "Goal name", errors);
  requirePositiveNumber(Number(payload.targetAmount), "Target amount", errors);

  if (payload.savedAmount !== undefined && Number(payload.savedAmount) < 0) {
    errors.push("Saved amount cannot be negative.");
  }

  if (payload.status && !GOAL_STATUS.includes(payload.status)) {
    errors.push("Invalid goal status.");
  }

  return errors;
}

export function validateReminder(payload) {
  const errors = [];
  requireString(payload.title, "Title", errors);
  requirePositiveNumber(Number(payload.amount), "Amount", errors);
  requireString(payload.dueDate, "Due date", errors);

  if (payload.type && !REMINDER_TYPES.includes(payload.type)) {
    errors.push("Invalid reminder type.");
  }

  if (payload.status && !REMINDER_STATUS.includes(payload.status)) {
    errors.push("Invalid reminder status.");
  }

  return errors;
}
