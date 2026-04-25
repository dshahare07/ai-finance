"use client";

import { useMemo, useState } from "react";
import { Mic, ReceiptText, UploadCloud } from "lucide-react";
import { useAuth } from "@/components/providers";
import { useApiData } from "@/components/dashboard/data-hooks";
import { TransactionForm } from "@/components/dashboard/forms";
import { DashboardPageShell } from "@/components/dashboard/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatusMessage } from "@/components/ui/status-message";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/services/api";
import { expenseCategories, formatCurrency, formatDate, incomeCategories } from "@/lib/utils";

const defaultFilters = {
  search: "",
  type: "",
  category: "",
  dateFrom: "",
  dateTo: "",
};

export default function TransactionsPage() {
  const { token } = useAuth();
  const { data, refresh } = useApiData("/transactions", []);
  const [filters, setFilters] = useState(defaultFilters);
  const [csvText, setCsvText] = useState("date,type,amount,note\n2026-04-01,expense,499,Netflix");
  const [csvPreview, setCsvPreview] = useState([]);
  const [receiptText, setReceiptText] = useState("Merchant Zomato total 420 date 2026-04-20");
  const [voiceDraft, setVoiceDraft] = useState("");
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [status, setStatus] = useState({ type: "info", message: "" });

  const categoryOptions = useMemo(
    () => [...new Set([...incomeCategories, ...expenseCategories])],
    [],
  );

  const filteredRows = useMemo(() => {
    return (data || []).filter((item) => {
      const search = filters.search.toLowerCase();
      const matchSearch =
        !search ||
        item.note?.toLowerCase().includes(search) ||
        item.category?.toLowerCase().includes(search);
      const matchType = !filters.type || item.type === filters.type;
      const matchCategory = !filters.category || item.category === filters.category;
      const matchFrom = !filters.dateFrom || new Date(item.date) >= new Date(filters.dateFrom);
      const matchTo = !filters.dateTo || new Date(item.date) <= new Date(filters.dateTo);
      return matchSearch && matchType && matchCategory && matchFrom && matchTo;
    });
  }, [data, filters]);

  const setError = (error) => {
    setStatus({ type: "error", message: error.message || "Something went wrong." });
  };

  const beginVoiceCapture = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      setVoiceDraft("Speech recognition is not supported in this browser.");
      setStatus({ type: "error", message: "Speech recognition is not supported in this browser." });
      return;
    }

    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new Recognition();
    recognition.lang = "en-IN";
    recognition.onresult = async (event) => {
      try {
        const transcript = event.results[0][0].transcript;
        setVoiceDraft(transcript);
        const parsed = await api.post("/transactions/voice-parse", { transcript }, token);
        await api.post("/transactions", parsed, token);
        setStatus({ type: "success", message: "Voice expense added successfully." });
        refresh();
      } catch (error) {
        setError(error);
      }
    };
    recognition.onerror = () => {
      setStatus({ type: "error", message: "Voice recognition failed. Please try again." });
    };
    recognition.start();
  };

  return (
    <DashboardPageShell
      title="Transactions"
      description="Filter, edit, delete, search, import, scan receipts, and add voice expenses."
    >
      <Card className="rounded-[32px]">
        <div className="grid gap-4 md:grid-cols-5">
          <Input
            placeholder="Search note or category"
            value={filters.search}
            onChange={(event) => setFilters({ ...filters, search: event.target.value })}
          />
          <Select
            value={filters.type}
            onChange={(event) => setFilters({ ...filters, type: event.target.value })}
          >
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </Select>
          <Select
            value={filters.category}
            onChange={(event) => setFilters({ ...filters, category: event.target.value })}
          >
            <option value="">All Categories</option>
            {categoryOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Input
            type="date"
            value={filters.dateFrom}
            onChange={(event) => setFilters({ ...filters, dateFrom: event.target.value })}
          />
          <Input
            type="date"
            value={filters.dateTo}
            onChange={(event) => setFilters({ ...filters, dateTo: event.target.value })}
          />
        </div>
        <div className="mt-4">
          <StatusMessage type={status.type} message={status.message} />
        </div>
      </Card>

      {editingTransaction ? (
        <TransactionForm
          key={editingTransaction.id}
          type={editingTransaction.type}
          initialValues={editingTransaction}
          allowTypeChange
          submitLabel="Update Transaction"
          onCancel={() => setEditingTransaction(null)}
          onSubmit={async (payload) => {
            await api.put(`/transactions/${editingTransaction.id}`, payload, token);
            setEditingTransaction(null);
            setStatus({ type: "success", message: "Transaction updated successfully." });
            refresh();
          }}
        />
      ) : null}

      <Card className="overflow-x-auto rounded-[32px]">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="pb-3">Date</th>
              <th className="pb-3">Type</th>
              <th className="pb-3">Category</th>
              <th className="pb-3">Amount</th>
              <th className="pb-3">Note</th>
              <th className="pb-3">Payment</th>
              <th className="pb-3">Recurring</th>
              <th className="pb-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="py-4">{formatDate(row.date)}</td>
                <td className="py-4">
                  <Badge tone={row.type === "income" ? "success" : "warning"}>{row.type}</Badge>
                </td>
                <td className="py-4">{row.category}</td>
                <td className="py-4 font-medium">{formatCurrency(row.amount)}</td>
                <td className="py-4">{row.note || "-"}</td>
                <td className="py-4">{row.paymentMode}</td>
                <td className="py-4">
                  {row.type === "expense" ? (
                    row.isRecurring ? (
                      <Badge tone="primary">{row.recurringFrequency || "Recurring"}</Badge>
                    ) : (
                      <Badge tone="neutral">One-time</Badge>
                    )
                  ) : (
                    "-"
                  )}
                </td>
                <td className="py-4">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setEditingTransaction(row);
                        setStatus({ type: "info", message: `Editing ${row.note || row.category}. Update any field below.` });
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      onClick={async () => {
                        try {
                          await api.delete(`/transactions/${row.id}`, token);
                          if (editingTransaction?.id === row.id) {
                            setEditingTransaction(null);
                          }
                          setStatus({
                            type: "success",
                            message: "Transaction deleted successfully.",
                          });
                          refresh();
                        } catch (error) {
                          setError(error);
                        }
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="space-y-4 rounded-[32px]">
          <div className="flex items-center gap-3">
            <UploadCloud size={20} />
            <h3 className="text-lg font-semibold">Bank Statement CSV Import</h3>
          </div>
          <Textarea value={csvText} onChange={(event) => setCsvText(event.target.value)} />
          <div className="flex gap-3">
            <Button
              onClick={async () => {
                try {
                  const result = await api.post("/transactions/import-csv", { csv: csvText }, token);
                  setCsvPreview(result.preview);
                  setStatus({ type: "success", message: "CSV preview generated." });
                } catch (error) {
                  setError(error);
                }
              }}
            >
              Preview
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                try {
                  await api.post("/transactions/import-csv", { csv: csvText, commit: true }, token);
                  setStatus({
                    type: "success",
                    message: "CSV transactions imported successfully.",
                  });
                  refresh();
                } catch (error) {
                  setError(error);
                }
              }}
            >
              Import Selected
            </Button>
          </div>
          <div className="space-y-2 text-sm text-muted">
            {csvPreview.slice(0, 3).map((row, index) => (
              <div key={`${row.note}-${index}`} className="surface rounded-2xl p-3">
                {row.date} | {row.type} | {row.category} | {formatCurrency(row.amount)}
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 rounded-[32px]">
          <div className="flex items-center gap-3">
            <ReceiptText size={20} />
            <h3 className="text-lg font-semibold">Receipt Scanner</h3>
          </div>
          <Textarea value={receiptText} onChange={(event) => setReceiptText(event.target.value)} />
          <Button
            onClick={async () => {
              try {
                const extracted = await api.post(
                  "/transactions/receipt-scan",
                  { fileName: "receipt.jpg", mockText: receiptText },
                  token,
                );
                await api.post(
                  "/transactions",
                  { ...extracted, type: "expense", paymentMode: "UPI" },
                  token,
                );
                setStatus({ type: "success", message: "Receipt expense added successfully." });
                refresh();
              } catch (error) {
                setError(error);
              }
            }}
          >
            Mock Scan & Add Expense
          </Button>
        </Card>

        <Card className="space-y-4 rounded-[32px]">
          <div className="flex items-center gap-3">
            <Mic size={20} />
            <h3 className="text-lg font-semibold">Voice Expense Entry</h3>
          </div>
          <p className="text-sm text-muted">
            Speak phrases like "Add food expense 250 rupees" or "Add food expense two hundred fifty rupees".
          </p>
          <Button onClick={beginVoiceCapture}>Start Listening</Button>
          <div className="surface rounded-2xl p-4 text-sm text-muted">
            {voiceDraft || "Captured voice text will appear here."}
          </div>
        </Card>
      </div>
    </DashboardPageShell>
  );
}
