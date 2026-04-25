"use client";

import { useAuth } from "@/components/providers";
import { TransactionForm } from "@/components/dashboard/forms";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { api } from "@/services/api";

export default function AddExpensePage() {
  const { token } = useAuth();

  return (
    <DashboardPageShell title="Add Expense" description="Capture daily spending, bills, subscriptions, EMI, and category-based outflow.">
      <TransactionForm type="expense" onSubmit={(payload) => api.post("/transactions", payload, token)} />
    </DashboardPageShell>
  );
}
