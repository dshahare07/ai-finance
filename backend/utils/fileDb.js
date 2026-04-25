import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "../data");

const files = {
  users: "users.json",
  transactions: "transactions.json",
  budgets: "budgets.json",
  goals: "goals.json",
  reminders: "reminders.json",
  predictions: "predictions.json",
};

async function ensureFile(collection) {
  const filePath = path.join(dataDir, files[collection]);
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, "[]", "utf8");
  }
  return filePath;
}

export async function readCollection(collection) {
  const filePath = await ensureFile(collection);
  const data = await fs.readFile(filePath, "utf8");
  return JSON.parse(data || "[]");
}

export async function writeCollection(collection, records) {
  const filePath = await ensureFile(collection);
  await fs.writeFile(filePath, JSON.stringify(records, null, 2), "utf8");
  return records;
}

export async function insertRecord(collection, record) {
  const records = await readCollection(collection);
  const item = { id: randomUUID(), createdAt: new Date().toISOString(), ...record };
  records.push(item);
  await writeCollection(collection, records);
  return item;
}

export async function updateRecord(collection, id, updater) {
  const records = await readCollection(collection);
  const index = records.findIndex((record) => record.id === id);

  if (index === -1) {
    return null;
  }

  const current = records[index];
  const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
  records[index] = { ...current, ...next, id: current.id };
  await writeCollection(collection, records);
  return records[index];
}

export async function removeRecord(collection, id) {
  const records = await readCollection(collection);
  const next = records.filter((record) => record.id !== id);

  if (next.length === records.length) {
    return false;
  }

  await writeCollection(collection, next);
  return true;
}

export async function findById(collection, id) {
  const records = await readCollection(collection);
  return records.find((record) => record.id === id) || null;
}
