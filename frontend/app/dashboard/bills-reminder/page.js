"use client";

import { useAuth } from "@/components/providers";
import { useApiData } from "@/components/dashboard/data-hooks";
import { ReminderForm } from "@/components/dashboard/forms";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/services/api";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function BillsReminderPage() {
  const { token } = useAuth();
  const { data, refresh } = useApiData("/reminders", []);

  return (
    <DashboardPageShell title="Bills / EMI Reminder" description="Track upcoming bills and EMIs, mark payments, and watch overdue statuses.">
      <ReminderForm
        onSubmit={async (payload) => {
          await api.post("/reminders", payload, token);
          refresh();
        }}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {data?.map((item) => (
          <Card key={item.id} className="rounded-[32px] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted">{item.type}</p>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted">Due {formatDate(item.dueDate)}</p>
              </div>
              <Badge tone={item.status === "paid" ? "success" : item.status === "overdue" ? "danger" : "warning"}>
                {item.status}
              </Badge>
            </div>
            <div className="surface rounded-2xl p-4 font-semibold">{formatCurrency(item.amount)}</div>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={async () => {
                  await api.put(`/reminders/${item.id}`, { status: "paid" }, token);
                  refresh();
                }}
              >
                Mark as Paid
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  await api.delete(`/reminders/${item.id}`, token);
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
