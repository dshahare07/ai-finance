import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export const expenseCategories = [
  "Food",
  "Shopping",
  "Travel",
  "Rent",
  "EMI",
  "Bills",
  "Health",
  "Education",
  "Entertainment",
  "Subscription",
  "Other",
];

export const incomeCategories = ["Salary", "Business", "Freelance", "Investment", "Gift", "Other"];
export const paymentModes = ["Cash", "UPI", "Card", "Bank Transfer", "Other"];
export const recurringFrequencies = ["Weekly", "Monthly", "Quarterly", "Yearly"];
export const reminderTypes = ["Bill", "EMI"];

export const featureCards = [
  "AI Expense Prediction",
  "Smart Budget Planner",
  "Financial Health Score",
  "Goal Saving Tracker",
  "Bill & EMI Reminder",
  "Monthly Reports",
  "AI Financial Assistant",
  "CSV Import",
  "Receipt Scanner",
  "Voice Expense Entry",
];

export const sidebarLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/add-income", label: "Add Income" },
  { href: "/dashboard/add-expense", label: "Add Expense" },
  { href: "/dashboard/transactions", label: "Transactions" },
  { href: "/dashboard/budget-planner", label: "Budget Planner" },
  { href: "/dashboard/ai-expense-prediction", label: "AI Expense Prediction" },
  { href: "/dashboard/ai-financial-assistant", label: "AI Financial Assistant" },
  { href: "/dashboard/goals-savings", label: "Goals & Savings" },
  { href: "/dashboard/bills-reminder", label: "Bills / EMI Reminder" },
  { href: "/dashboard/reports", label: "Reports" },
  { href: "/dashboard/profile-settings", label: "Profile Settings" },
];
