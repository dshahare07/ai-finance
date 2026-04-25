import { parse } from "csv-parse/sync";
import { findById, insertRecord, readCollection, removeRecord, updateRecord } from "../utils/fileDb.js";
import { validateTransaction } from "../models/validators.js";
import { detectSubscriptions } from "../utils/analytics.js";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, RECURRING_FREQUENCIES } from "../models/constants.js";

const NUMBER_WORDS = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  thousand: 1000,
  lakh: 100000,
};

function parseNumber(text) {
  return Number(String(text).replace(/[^\d.-]/g, "")) || 0;
}

function extractAmountFromText(text) {
  const source = String(text || "").trim();
  if (!source) return 0;

  const keywordMatch =
    source.match(/(?:amount|total|paid|price|expense|rs\.?|inr|rupees?)\s*[:\-]?\s*(\d[\d,]*(?:\.\d+)?)/i) ||
    source.match(/(\d[\d,]*(?:\.\d+)?)\s*(?:rs\.?|inr|rupees?)/i);

  if (keywordMatch) {
    return parseNumber(keywordMatch[1]);
  }

  const candidates = [...source.matchAll(/\d[\d,]*(?:\.\d+)?/g)]
    .map((match) => parseNumber(match[0]))
    .filter((value) => value > 0);

  if (!candidates.length) {
    return 0;
  }

  const plausibleCurrency = candidates.find((value) => value < 1000000);
  return plausibleCurrency || candidates[0];
}

function parseSpokenNumber(text) {
  const normalized = String(text || "")
    .toLowerCase()
    .replace(/[^a-z\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) return 0;

  let total = 0;
  let current = 0;

  for (const word of normalized.split(" ")) {
    if (word === "and") continue;
    const value = NUMBER_WORDS[word];
    if (value === undefined) continue;

    if (value === 100) {
      current = (current || 1) * value;
      continue;
    }

    if (value >= 1000) {
      current = (current || 1) * value;
      total += current;
      current = 0;
      continue;
    }

    current += value;
  }

  return total + current;
}

function detectCategory(note, type) {
  const source = `${note || ""}`.toLowerCase();
  const candidates = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const matched = candidates.find((item) => source.includes(item.toLowerCase()));
  return matched || "Other";
}

function parseRecurringFlag(value, type = "expense") {
  if (type !== "expense") return false;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    return ["true", "yes", "1", "recurring"].includes(value.toLowerCase());
  }
  return false;
}

function parseRecurringFrequency(value) {
  if (!value || typeof value !== "string") return "Monthly";
  const normalized = RECURRING_FREQUENCIES.find(
    (item) => item.toLowerCase() === value.toLowerCase(),
  );
  return normalized || "Monthly";
}

export async function createTransaction(req, res) {
  const isRecurring = parseRecurringFlag(req.body.isRecurring, req.body.type);
  const payload = {
    userId: req.user.id,
    type: req.body.type,
    category: req.body.category,
    amount: Number(req.body.amount),
    note: req.body.note || "",
    paymentMode: req.body.paymentMode || "UPI",
    date: req.body.date,
    isRecurring,
    recurringFrequency: isRecurring ? parseRecurringFrequency(req.body.recurringFrequency) : "",
  };
  const errors = validateTransaction(payload);

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const transaction = await insertRecord("transactions", payload);
  return res.status(201).json(transaction);
}

export async function listTransactions(req, res) {
  const transactions = await readCollection("transactions");
  const {
    type,
    category,
    search,
    dateFrom,
    dateTo,
    paymentMode,
  } = req.query;

  const filtered = transactions
    .filter((item) => item.userId === req.user.id)
    .filter((item) => (type ? item.type === type : true))
    .filter((item) => (category ? item.category === category : true))
    .filter((item) => (paymentMode ? item.paymentMode === paymentMode : true))
    .filter((item) => (dateFrom ? new Date(item.date) >= new Date(dateFrom) : true))
    .filter((item) => (dateTo ? new Date(item.date) <= new Date(dateTo) : true))
    .filter((item) => {
      if (!search) return true;
      const text = search.toLowerCase();
      return (
        item.note?.toLowerCase().includes(text) || item.category?.toLowerCase().includes(text)
      );
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return res.json(filtered);
}

export async function getTransaction(req, res) {
  const transaction = await findById("transactions", req.params.id);

  if (!transaction || transaction.userId !== req.user.id) {
    return res.status(404).json({ message: "Transaction not found." });
  }

  return res.json(transaction);
}

export async function updateTransaction(req, res) {
  const current = await findById("transactions", req.params.id);
  if (!current || current.userId !== req.user.id) {
    return res.status(404).json({ message: "Transaction not found." });
  }

  const payload = {
    ...current,
    type: req.body.type ?? current.type,
    category: req.body.category ?? current.category,
    amount: req.body.amount !== undefined ? Number(req.body.amount) : Number(current.amount),
    note: req.body.note ?? current.note,
    paymentMode: req.body.paymentMode ?? current.paymentMode,
    date: req.body.date ?? current.date,
    isRecurring:
      req.body.isRecurring !== undefined
        ? parseRecurringFlag(req.body.isRecurring, req.body.type ?? current.type)
        : Boolean(current.isRecurring),
    recurringFrequency:
      req.body.isRecurring !== undefined || req.body.recurringFrequency !== undefined
        ? parseRecurringFlag(req.body.isRecurring ?? current.isRecurring, req.body.type ?? current.type)
          ? parseRecurringFrequency(req.body.recurringFrequency ?? current.recurringFrequency)
          : ""
        : current.recurringFrequency || "",
  };
  const errors = validateTransaction(payload);

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const updated = await updateRecord("transactions", req.params.id, payload);
  return res.json(updated);
}

export async function deleteTransaction(req, res) {
  const current = await findById("transactions", req.params.id);
  if (!current || current.userId !== req.user.id) {
    return res.status(404).json({ message: "Transaction not found." });
  }

  await removeRecord("transactions", req.params.id);
  return res.json({ message: "Transaction deleted successfully." });
}

export async function importTransactions(req, res) {
  const csv = req.body.csv || "";
  const rows = parse(csv, { columns: true, skip_empty_lines: true });
  const preview = rows.map((row) => {
    const amount = parseNumber(row.amount || row.Amount || row.debit || row.credit);
    const type =
      row.type?.toLowerCase() ||
      (row.credit ? "income" : row.debit ? "expense" : amount >= 0 ? "income" : "expense");

    return {
      type,
      category: detectCategory(row.note || row.description || row.merchant, type),
      amount: Math.abs(amount),
      note: row.note || row.description || row.merchant || "",
      paymentMode: row.paymentMode || "Bank Transfer",
      date: row.date || row.Date || new Date().toISOString().slice(0, 10),
      isRecurring: parseRecurringFlag(
        row.isRecurring || row.recurring || row.recurringExpense,
        type,
      ),
      recurringFrequency: parseRecurringFrequency(
        row.recurringFrequency || row.frequency || row.interval,
      ),
    };
  });

  if (req.body.commit) {
    const inserted = [];
    for (const item of preview) {
      inserted.push(await insertRecord("transactions", { userId: req.user.id, ...item }));
    }
    return res.json({ inserted, preview });
  }

  return res.json({ preview });
}

export async function mockReceiptScan(req, res) {
  const text = `${req.body.fileName || "receipt"} ${req.body.mockText || ""}`.toLowerCase();
  const amount = extractAmountFromText(req.body.mockText || "499");
  const dateMatch = (req.body.mockText || "").match(/\d{4}-\d{2}-\d{2}/);
  const category = detectCategory(text, "expense");

  if (amount <= 0) {
    return res.status(400).json({
      message: "Could not detect a valid amount from the receipt text. Include a number like 499 or 'total 499'.",
    });
  }

  return res.json({
    merchant: req.body.fileName?.replace(/\.[^.]+$/, "") || "Scanned Merchant",
    amount,
    date: dateMatch?.[0] || new Date().toISOString().slice(0, 10),
    category,
    note: "Mock OCR extraction completed. Replace with OCR provider later.",
    isRecurring: false,
    recurringFrequency: "",
  });
}

export async function parseVoiceExpense(req, res) {
  const transcript = `${req.body.transcript || ""}`.toLowerCase();
  const amountMatch = transcript.match(/(\d[\d,]*(?:\.\d+)?)/);
  const amount = amountMatch ? parseNumber(amountMatch[1]) : parseSpokenNumber(transcript);
  const category = detectCategory(transcript, "expense");

  if (amount <= 0) {
    return res.status(400).json({
      message:
        "Could not detect a valid amount from voice input. Try saying something like 'Add food expense 250 rupees'.",
    });
  }

  return res.json({
    type: "expense",
    category,
    amount,
    note: req.body.transcript || "",
    paymentMode: "UPI",
    date: new Date().toISOString().slice(0, 10),
    isRecurring: false,
    recurringFrequency: "",
  });
}

export async function getSubscriptions(req, res) {
  const transactions = await readCollection("transactions");
  const subscriptions = detectSubscriptions(transactions.filter((item) => item.userId === req.user.id));
  return res.json(subscriptions);
}
