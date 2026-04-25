"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatusMessage } from "@/components/ui/status-message";
import { Textarea } from "@/components/ui/textarea";
import {
  expenseCategories,
  incomeCategories,
  paymentModes,
  recurringFrequencies,
  reminderTypes,
} from "@/lib/utils";

function Field({ label, children }) {
  return (
    <label className="space-y-2 text-sm">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

function buildTransactionFormState(type, initialValues) {
  return initialValues
    ? {
        type: initialValues.type ?? type,
        category: initialValues.category ?? ((initialValues.type ?? type) === "income" ? "Salary" : "Food"),
        amount: initialValues.amount ?? "",
        note: initialValues.note ?? "",
        paymentMode: initialValues.paymentMode ?? "UPI",
        date: initialValues.date ?? new Date().toISOString().slice(0, 10),
        isRecurring: Boolean(initialValues.isRecurring),
        recurringFrequency: initialValues.recurringFrequency || "Monthly",
      }
    : {
        type,
        category: type === "income" ? "Salary" : "Food",
        amount: "",
        note: "",
        paymentMode: "UPI",
        date: new Date().toISOString().slice(0, 10),
        isRecurring: false,
        recurringFrequency: "Monthly",
      };
}

export function TransactionForm({
  type = "expense",
  initialValues,
  onSubmit,
  submitLabel,
  allowTypeChange = false,
  onCancel,
}) {
  const [form, setForm] = useState(buildTransactionFormState(type, initialValues));
  const [status, setStatus] = useState({ type: "info", message: "" });

  useEffect(() => {
    setForm(buildTransactionFormState(type, initialValues));
    setStatus({ type: "info", message: "" });
  }, [type, initialValues]);

  const activeType = allowTypeChange ? form.type : type;
  const categories = activeType === "income" ? incomeCategories : expenseCategories;

  const handleTypeChange = (nextType) => {
    setForm((current) => ({
      ...current,
      type: nextType,
      category: nextType === "income" ? "Salary" : "Food",
      isRecurring: nextType === "expense" ? current.isRecurring : false,
      recurringFrequency: nextType === "expense" ? current.recurringFrequency : "Monthly",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.amount || Number(form.amount) <= 0) {
      setStatus({ type: "error", message: "Amount must be a positive number." });
      return;
    }

    if (!form.date) {
      setStatus({ type: "error", message: "Date is required." });
      return;
    }

    try {
      await onSubmit({
        ...form,
        type: activeType,
        amount: Number(form.amount),
        isRecurring: activeType === "expense" ? Boolean(form.isRecurring) : false,
        recurringFrequency:
          activeType === "expense" && form.isRecurring ? form.recurringFrequency : "",
      });
      setStatus({
        type: "success",
        message: `${activeType === "income" ? "Income" : "Expense"} saved successfully.`,
      });
      if (!initialValues) {
        setForm(buildTransactionFormState(type));
      }
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    }
  };

  return (
    <Card className="rounded-[32px]">
      <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        {allowTypeChange ? (
          <Field label="Transaction Type">
            <Select value={form.type} onChange={(event) => handleTypeChange(event.target.value)}>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </Select>
          </Field>
        ) : null}
        <Field label="Category">
          <Select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Amount">
          <Input type="number" min="1" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} />
        </Field>
        <Field label="Payment Mode">
          <Select value={form.paymentMode} onChange={(event) => setForm({ ...form, paymentMode: event.target.value })}>
            {paymentModes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </Field>
        <Field label="Date">
          <Input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
        </Field>
        {activeType === "expense" ? (
          <>
            <div className="md:col-span-2">
              <Field label="Recurring Expense">
                <div className="grid grid-cols-2 gap-3 rounded-3xl bg-white/5 p-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, isRecurring: false, recurringFrequency: "Monthly" })}
                    className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                      !form.isRecurring
                        ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                        : "surface text-muted"
                    }`}
                  >
                    One-time Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, isRecurring: true })}
                    className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                      form.isRecurring
                        ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                        : "surface text-muted"
                    }`}
                  >
                    Recurring Expense
                  </button>
                </div>
              </Field>
            </div>
            {form.isRecurring ? (
              <Field label="Recurring Frequency">
                <Select
                  value={form.recurringFrequency}
                  onChange={(event) =>
                    setForm({ ...form, recurringFrequency: event.target.value })
                  }
                >
                  {recurringFrequencies.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : null}
          </>
        ) : null}
        <div className="md:col-span-2">
          <Field label="Note">
            <Textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Optional note or merchant name" />
          </Field>
        </div>
        <div className="md:col-span-2 space-y-3">
          <StatusMessage type={status.type} message={status.message} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" className="h-11 rounded-2xl px-6">
              {submitLabel || (activeType === "income" ? "Add Income" : "Add Expense")}
            </Button>
            {onCancel ? (
              <Button type="button" variant="outline" className="h-11 rounded-2xl px-6" onClick={onCancel}>
                Cancel
              </Button>
            ) : null}
          </div>
        </div>
      </form>
    </Card>
  );
}

export function BudgetForm({ onSubmit }) {
  const [form, setForm] = useState({
    category: "Food",
    monthlyLimit: "",
    month: new Date().toISOString().slice(0, 7),
  });
  const [message, setMessage] = useState("");

  return (
    <Card className="rounded-[32px]">
      <form
        className="grid gap-4 md:grid-cols-3"
        onSubmit={async (event) => {
          event.preventDefault();
          if (Number(form.monthlyLimit) <= 0) {
            setMessage("Monthly budget must be positive.");
            return;
          }
          await onSubmit({ ...form, monthlyLimit: Number(form.monthlyLimit) });
          setMessage("Budget created successfully.");
          setForm({ ...form, monthlyLimit: "" });
        }}
      >
        <Field label="Category">
          <Select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
            {expenseCategories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </Field>
        <Field label="Monthly Limit">
          <Input type="number" min="1" value={form.monthlyLimit} onChange={(event) => setForm({ ...form, monthlyLimit: event.target.value })} />
        </Field>
        <Field label="Month">
          <Input type="month" value={form.month} onChange={(event) => setForm({ ...form, month: event.target.value })} />
        </Field>
        <div className="md:col-span-3 space-y-3">
          <StatusMessage type={message ? "success" : "info"} message={message} />
          <Button type="submit">Save Budget</Button>
        </div>
      </form>
    </Card>
  );
}

export function GoalForm({ onSubmit }) {
  const [form, setForm] = useState({
    goalName: "",
    targetAmount: "",
    savedAmount: "",
    deadline: "",
  });

  return (
    <Card className="rounded-[32px]">
      <form
        className="grid gap-4 md:grid-cols-2"
        onSubmit={async (event) => {
          event.preventDefault();
          await onSubmit({
            ...form,
            targetAmount: Number(form.targetAmount),
            savedAmount: Number(form.savedAmount || 0),
          });
          setForm({ goalName: "", targetAmount: "", savedAmount: "", deadline: "" });
        }}
      >
        <Field label="Goal Name">
          <Input value={form.goalName} onChange={(event) => setForm({ ...form, goalName: event.target.value })} required />
        </Field>
        <Field label="Target Amount">
          <Input type="number" min="1" value={form.targetAmount} onChange={(event) => setForm({ ...form, targetAmount: event.target.value })} required />
        </Field>
        <Field label="Saved Amount">
          <Input type="number" min="0" value={form.savedAmount} onChange={(event) => setForm({ ...form, savedAmount: event.target.value })} />
        </Field>
        <Field label="Deadline">
          <Input type="date" value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} />
        </Field>
        <div className="md:col-span-2">
          <Button type="submit">Create Goal</Button>
        </div>
      </form>
    </Card>
  );
}

export function ReminderForm({ onSubmit }) {
  const [form, setForm] = useState({
    title: "",
    amount: "",
    dueDate: "",
    type: "Bill",
  });

  return (
    <Card className="rounded-[32px]">
      <form
        className="grid gap-4 md:grid-cols-2"
        onSubmit={async (event) => {
          event.preventDefault();
          await onSubmit({ ...form, amount: Number(form.amount) });
          setForm({ title: "", amount: "", dueDate: "", type: "Bill" });
        }}
      >
        <Field label="Title">
          <Input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
        </Field>
        <Field label="Amount">
          <Input type="number" min="1" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} required />
        </Field>
        <Field label="Due Date">
          <Input type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} required />
        </Field>
        <Field label="Type">
          <Select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
            {reminderTypes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </Field>
        <div className="md:col-span-2">
          <Button type="submit">Add Reminder</Button>
        </div>
      </form>
    </Card>
  );
}
