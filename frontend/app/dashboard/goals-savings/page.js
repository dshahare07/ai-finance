"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers";
import { GoalForm } from "@/components/dashboard/forms";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useApiData } from "@/components/dashboard/data-hooks";
import { api } from "@/services/api";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function GoalsSavingsPage() {
  const { token } = useAuth();
  const { data, refresh } = useApiData("/goals", []);
  const [topUp, setTopUp] = useState({});

  return (
    <DashboardPageShell title="Goals & Savings" description="Create savings goals, add saved amounts, and monitor progress toward deadlines.">
      <GoalForm
        onSubmit={async (payload) => {
          await api.post("/goals", payload, token);
          refresh();
        }}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {data?.map((goal) => (
          <Card key={goal.id} className="rounded-[32px] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-muted">Deadline {formatDate(goal.deadline)}</p>
                <h3 className="text-xl font-semibold">{goal.goalName}</h3>
              </div>
              <Badge tone={goal.status === "completed" ? "success" : "primary"}>{goal.status}</Badge>
            </div>
            <Progress value={goal.progress} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Metric label="Saved" value={formatCurrency(goal.savedAmount)} />
              <Metric label="Target" value={formatCurrency(goal.targetAmount)} />
              <Metric label="Progress" value={`${goal.progress}%`} />
            </div>
            <div className="flex gap-3">
              <Input
                type="number"
                min="1"
                placeholder="Add saved amount"
                value={topUp[goal.id] || ""}
                onChange={(event) => setTopUp({ ...topUp, [goal.id]: event.target.value })}
              />
              <Button
                onClick={async () => {
                  await api.put(`/goals/${goal.id}`, { addSavedAmount: Number(topUp[goal.id] || 0) }, token);
                  setTopUp({ ...topUp, [goal.id]: "" });
                  refresh();
                }}
              >
                Add
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  await api.delete(`/goals/${goal.id}`, token);
                  refresh();
                }}
              >
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </DashboardPageShell>
  );
}

function Metric({ label, value }) {
  return (
    <div className="surface rounded-2xl p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}
