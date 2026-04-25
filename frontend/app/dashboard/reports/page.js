"use client";

import { Download, FileSpreadsheet } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/providers";
import { useApiData } from "@/components/dashboard/data-hooks";
import { ExpensePieChart, IncomeExpenseBarChart } from "@/components/dashboard/charts";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/services/api";
import { formatCurrency } from "@/lib/utils";

export default function ReportsPage() {
  const { token } = useAuth();
  const monthly = useApiData("/reports/monthly", null);
  const category = useApiData("/reports/category", []);
  const [downloading, setDownloading] = useState("");

  const downloadWithAuth = async (path, fileName) => {
    try {
      setDownloading(fileName);
      const response = await fetch(api.getUrl(path), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloading("");
    }
  };

  return (
    <DashboardPageShell
      title="Reports"
      description="Monthly, yearly, category-wise, PDF-ready, and CSV exportable finance reporting."
      action={
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => downloadWithAuth("/reports/download-pdf", "finance-report.pdf")}
          >
            <Download className="mr-2" size={16} />
            {downloading === "finance-report.pdf" ? "Preparing..." : "PDF"}
          </Button>
          <Button onClick={() => downloadWithAuth("/reports/export-csv", "transactions.csv")}>
            <FileSpreadsheet className="mr-2" size={16} />
            {downloading === "transactions.csv" ? "Preparing..." : "CSV"}
          </Button>
        </div>
      }
    >
      {monthly.data ? (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Metric label="Total Income" value={formatCurrency(monthly.data.totalIncome)} />
            <Metric label="Total Expense" value={formatCurrency(monthly.data.totalExpense)} />
            <Metric label="Savings" value={formatCurrency(monthly.data.savings)} />
            <Metric label="Highest Spending Category" value={monthly.data.highestCategory?.name || "-"} />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <ExpensePieChart data={category.data || []} />
            <IncomeExpenseBarChart data={monthly.data.monthlySeries || []} />
          </div>
        </>
      ) : (
        <Card className="rounded-[32px]">Loading reports...</Card>
      )}
    </DashboardPageShell>
  );
}

function Metric({ label, value }) {
  return (
    <Card className="rounded-[32px]">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-3 text-2xl font-bold">{value}</p>
    </Card>
  );
}
