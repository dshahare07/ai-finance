"use client";

import { useAuth } from "@/components/providers";
import { TransactionForm } from "@/components/dashboard/forms";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { api } from "@/services/api";

export default function AddIncomePage() {
  const { token } = useAuth();

  return (
    <DashboardPageShell title="Add Income" description="Record salary, freelance work, investments, and other income sources.">
      <TransactionForm type="income" onSubmit={(payload) => api.post("/transactions", payload, token)} />
    </DashboardPageShell>
  );
}
