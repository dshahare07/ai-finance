"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers";
import { useApiData } from "@/components/dashboard/data-hooks";
import { SpendingLineChart } from "@/components/dashboard/charts";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusMessage } from "@/components/ui/status-message";
import { api } from "@/services/api";
import { formatCurrency } from "@/lib/utils";

export default function AIPredictionPage() {
  const { token } = useAuth();
  const { data, refresh } = useApiData("/ai/predictions", []);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [whatIf, setWhatIf] = useState({
    foodReductionPercent: 20,
    monthlySavingsBoost: 5000,
    subscriptionReduction: 1000,
    incomeIncreasePercent: 10,
  });
  const [whatIfResult, setWhatIfResult] = useState(null);
  const [message, setMessage] = useState("");

  const latest = data?.at(-1);

  return (
    <DashboardPageShell title="AI Expense Prediction" description="Forecast next month’s expense, savings, risk level, and smarter money decisions.">
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-[32px] space-y-5">
          <h3 className="text-xl font-semibold">Generate prediction</h3>
          <Input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
          <Button
            onClick={async () => {
              await api.post("/ai/predict", { month }, token);
              setMessage("Prediction generated successfully.");
              refresh();
            }}
          >
            Run AI Prediction
          </Button>
          <StatusMessage type="success" message={message} />
          {latest && (
            <div className="grid gap-4 md:grid-cols-2">
              <InsightCard label="Predicted Expense" value={formatCurrency(latest.predictedExpense)} />
              <InsightCard label="Predicted Savings" value={formatCurrency(latest.predictedSavings)} />
              <InsightCard label="Risk Level" value={latest.riskLevel} />
              <InsightCard label="Top Message" value={latest.message} />
            </div>
          )}
          {latest?.suggestions?.length ? (
            <div className="space-y-3">
              {latest.suggestions.map((item) => (
                <div key={item} className="surface rounded-2xl p-4 text-sm text-muted">
                  {item}
                </div>
              ))}
            </div>
          ) : null}
        </Card>

        <Card className="rounded-[32px] space-y-4">
          <h3 className="text-xl font-semibold">What If Analysis</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <Input type="number" value={whatIf.foodReductionPercent} onChange={(event) => setWhatIf({ ...whatIf, foodReductionPercent: event.target.value })} placeholder="Food reduction %" />
            <Input type="number" value={whatIf.monthlySavingsBoost} onChange={(event) => setWhatIf({ ...whatIf, monthlySavingsBoost: event.target.value })} placeholder="Monthly savings boost" />
            <Input type="number" value={whatIf.subscriptionReduction} onChange={(event) => setWhatIf({ ...whatIf, subscriptionReduction: event.target.value })} placeholder="Reduce subscriptions by" />
            <Input type="number" value={whatIf.incomeIncreasePercent} onChange={(event) => setWhatIf({ ...whatIf, incomeIncreasePercent: event.target.value })} placeholder="Income increase %" />
          </div>
          <Button
            variant="secondary"
            onClick={async () => {
              const result = await api.post("/ai/what-if", whatIf, token);
              setWhatIfResult(result);
            }}
          >
            Simulate Scenario
          </Button>
          {whatIfResult && (
            <div className="grid gap-4 md:grid-cols-2">
              <InsightCard label="Estimated Savings" value={formatCurrency(whatIfResult.estimatedSavings)} />
              <InsightCard label="Improved Balance" value={formatCurrency(whatIfResult.improvedBalance)} />
              <InsightCard label="Future Projection" value={formatCurrency(whatIfResult.futureSavingsProjection)} />
              <InsightCard label="Improved Score" value={`${whatIfResult.improvedFinancialHealthScore}/100`} />
            </div>
          )}
        </Card>
      </div>

      <SpendingLineChart data={(data || []).map((item) => ({ month: item.month, amount: item.predictedExpense }))} title="Prediction History" xKey="month" dataKey="amount" />
    </DashboardPageShell>
  );
}

function InsightCard({ label, value }) {
  return (
    <div className="surface rounded-2xl p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}
