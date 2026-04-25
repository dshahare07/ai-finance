import { findById, insertRecord, readCollection, removeRecord, updateRecord } from "../utils/fileDb.js";
import { validateReminder } from "../models/validators.js";
import { getUpcomingReminders } from "../utils/analytics.js";

export async function createReminder(req, res) {
  const payload = {
    userId: req.user.id,
    title: req.body.title,
    amount: Number(req.body.amount),
    dueDate: req.body.dueDate,
    type: req.body.type || "Bill",
    status: req.body.status || "pending",
  };
  const errors = validateReminder(payload);

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const reminder = await insertRecord("reminders", payload);
  return res.status(201).json(reminder);
}

export async function listReminders(req, res) {
  const reminders = await readCollection("reminders");
  return res.json(getUpcomingReminders(reminders.filter((item) => item.userId === req.user.id)));
}

export async function updateReminder(req, res) {
  const current = await findById("reminders", req.params.id);
  if (!current || current.userId !== req.user.id) {
    return res.status(404).json({ message: "Reminder not found." });
  }

  const payload = {
    ...current,
    title: req.body.title ?? current.title,
    amount: req.body.amount !== undefined ? Number(req.body.amount) : current.amount,
    dueDate: req.body.dueDate ?? current.dueDate,
    type: req.body.type ?? current.type,
    status: req.body.status ?? current.status,
  };
  const errors = validateReminder(payload);

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const updated = await updateRecord("reminders", req.params.id, payload);
  return res.json(updated);
}

export async function deleteReminder(req, res) {
  const current = await findById("reminders", req.params.id);
  if (!current || current.userId !== req.user.id) {
    return res.status(404).json({ message: "Reminder not found." });
  }

  await removeRecord("reminders", req.params.id);
  return res.json({ message: "Reminder deleted successfully." });
}
