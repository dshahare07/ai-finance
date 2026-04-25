"use client";

import { useAuth } from "@/components/providers";
import { useApiData } from "@/components/dashboard/data-hooks";
import { BudgetForm } from "@/components/dashboard/forms";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { api } from "@/services/api";
import { formatCurrency } from "@/lib/utils";

export default function BudgetPlannerPage() {
  const { token } = useAuth();
  const { data, refresh } = useApiData("/budget", []);

  return (
    <DashboardPageShell title="Budget Planner" description="Set category-wise monthly budgets and track usage automatically from expense transactions.">
      <BudgetForm
        onSubmit={async (payload) => {
          await api.post("/budget", payload, token);
          refresh();
        }}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {data?.map((item) => (
          <Card key={item.id} className="rounded-[32px] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted">{item.month}</p>
                <h3 className="text-xl font-semibold">{item.category}</h3>
              </div>
              <Badge tone={item.usedPercent > 100 ? "danger" : item.usedPercent > 80 ? "warning" : "success"}>
                {item.usedPercent > 100 ? "Exceeded" : item.usedPercent > 80 ? "Warning" : "Healthy"}
              </Badge>
            </div>
            <Progress value={item.usedPercent} />
            <div className="grid gap-3 sm:grid-cols-3">
              <BudgetMetric label="Limit" value={formatCurrency(item.monthlyLimit)} />
              <BudgetMetric label="Used" value={formatCurrency(item.usedAmount)} />
              <BudgetMetric label="Remaining" value={formatCurrency(item.remainingAmount)} />
            </div>
            <Button
              variant="danger"
              onClick={async () => {
                await api.delete(`/budget/${item.id}`, token);
                refresh();
              }}
            >
              Delete Budget
            </Button>
          </Card>
        ))}
      </div>
    </DashboardPageShell>
  );
}

function BudgetMetric({ label, value }) {
  return (
    <div className="surface rounded-2xl p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}
