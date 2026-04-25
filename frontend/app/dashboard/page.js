"use client";

import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, PiggyBank, ShieldCheck, Wallet } from "lucide-react";
import { useApiData } from "@/components/dashboard/data-hooks";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { ExpensePieChart, IncomeExpenseBarChart, SpendingLineChart } from "@/components/dashboard/charts";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

const statMeta = [
  { key: "totalIncome", label: "Total Income", icon: ArrowUpCircle, tone: "success" },
  { key: "totalExpense", label: "Total Expense", icon: ArrowDownCircle, tone: "warning" },
  { key: "remainingBalance", label: "Remaining Balance", icon: Wallet, tone: "primary" },
  { key: "monthlySavings", label: "Monthly Savings", icon: PiggyBank, tone: "success" },
  { key: "budgetUsedPercent", label: "Budget Used %", icon: AlertTriangle, tone: "warning", suffix: "%" },
  { key: "financialHealthScore", label: "AI Financial Health Score", icon: ShieldCheck, tone: "primary", raw: true, suffix: " / 100" },
];

export default function DashboardPage() {
  const { data, loading } = useApiData("/dashboard", null);

  return (
    <DashboardPageShell
      title="Dashboard"
      description="Your income, spending, savings, budgets, and AI insights in one responsive workspace."
    >
      {loading || !data ? (
        <Card className="rounded-[32px]">Loading dashboard analytics...</Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {statMeta.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.key} className="rounded-[32px]">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted">{item.label}</p>
                      <h3 className="mt-2 text-3xl font-bold">
                        {item.raw
                          ? `${data.cards[item.key]}${item.suffix || ""}`
                          : item.suffix
                            ? `${data.cards[item.key]}${item.suffix}`
                            : formatCurrency(data.cards[item.key])}
                      </h3>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--secondary)] text-[var(--primary)]">
                      <Icon size={20} />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <ExpensePieChart data={data.charts.expenseByCategory} />
            <IncomeExpenseBarChart data={data.charts.monthlyIncomeExpense} />
            <SpendingLineChart data={data.charts.dailySpendingTrend} />
            <SpendingLineChart data={data.charts.predictionChart} title="Prediction Chart" xKey="month" dataKey="predictedExpense" />
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <Card className="rounded-[32px]">
              <CardHeader>
                <CardTitle>Upcoming Bills / EMI</CardTitle>
              </CardHeader>
              <div className="space-y-3">
                {data.sections.reminders.length ? data.sections.reminders.map((item) => (
                  <div key={item.id} className="surface rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-sm text-muted">{formatDate(item.dueDate)}</p>
                      </div>
                      <Badge tone={item.status === "paid" ? "success" : item.status === "overdue" ? "danger" : "warning"}>
                        {item.status}
                      </Badge>
                    </div>
                  </div>
                )) : <p className="text-sm text-muted">No reminders yet.</p>}
              </div>
            </Card>

            <Card className="rounded-[32px]">
              <CardHeader>
                <CardTitle>Budget Overview</CardTitle>
              </CardHeader>
              <div className="space-y-3">
                {data.sections.budgets.length ? data.sections.budgets.map((item) => (
                  <div key={item.id} className="surface rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{item.category}</p>
                        <p className="text-sm text-muted">{formatCurrency(item.usedAmount)} / {formatCurrency(item.monthlyLimit)}</p>
                      </div>
                      <Badge tone={item.usedPercent > 100 ? "danger" : item.usedPercent > 80 ? "warning" : "success"}>
                        {item.usedPercent}%
                      </Badge>
                    </div>
                  </div>
                )) : <p className="text-sm text-muted">No budgets set yet.</p>}
              </div>
            </Card>

            <Card className="rounded-[32px]">
              <CardHeader>
                <CardTitle>Detected Subscriptions</CardTitle>
              </CardHeader>
              <div className="space-y-3">
                {data.sections.subscriptions.length ? data.sections.subscriptions.map((item) => (
                  <div key={item.label} className="surface rounded-2xl p-4">
                    <p className="font-medium">{item.label}</p>
                    <p className="text-sm text-muted">
                      {formatCurrency(item.amount)} • {item.occurrences} repeats
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {item.recurringFrequency || "Monthly"} • {item.source || "Detected"}
                    </p>
                  </div>
                )) : <p className="text-sm text-muted">Recurring subscriptions will appear after repeated expense entries.</p>}
              </div>
            </Card>
          </div>
        </>
      )}
    </DashboardPageShell>
  );
}
