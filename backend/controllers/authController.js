import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { insertRecord, readCollection, removeRecord, updateRecord, writeCollection } from "../utils/fileDb.js";
import { validateUser } from "../models/validators.js";

function signToken(user) {
  return jwt.sign({ userId: user.id }, process.env.JWT_SECRET || "dev_secret", {
    expiresIn: "7d",
  });
}

function sanitizeUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

export async function register(req, res) {
  const payload = {
    name: req.body.name?.trim(),
    email: req.body.email?.trim().toLowerCase(),
    password: req.body.password,
    phone: req.body.phone?.trim() || "",
    monthlyIncome: Number(req.body.monthlyIncome || 0),
  };
  const errors = validateUser(payload);

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const users = await readCollection("users");
  const exists = users.some((user) => user.email === payload.email);
  if (exists) {
    return res.status(409).json({ message: "Email already registered." });
  }

  const password = await bcrypt.hash(payload.password, 10);
  const user = await insertRecord("users", { ...payload, password });
  const token = signToken(user);

  return res.status(201).json({ token, user: sanitizeUser(user) });
}

export async function login(req, res) {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password || "";

  const users = await readCollection("users");
  const user = users.find((item) => item.email === email);

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const matched = await bcrypt.compare(password, user.password);

  if (!matched) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const token = signToken(user);
  return res.json({ token, user: sanitizeUser(user) });
}

export async function me(req, res) {
  return res.json({ user: sanitizeUser(req.user) });
}

export async function updateProfile(req, res) {
  const payload = {
    name: req.body.name?.trim(),
    phone: req.body.phone?.trim(),
    monthlyIncome:
      req.body.monthlyIncome !== undefined ? Number(req.body.monthlyIncome) : undefined,
  };
  const errors = validateUser(payload, { isProfile: true });

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const updated = await updateRecord("users", req.user.id, (current) => ({
    ...current,
    ...payload,
    ...(req.body.password
      ? {
          password: bcrypt.hashSync(req.body.password, 10),
        }
      : {}),
  }));

  return res.json({ user: sanitizeUser(updated) });
}

export async function forgotPassword(req, res) {
  const email = req.body.email?.trim().toLowerCase();
  return res.json({
    message: email
      ? `Password reset is prepared for ${email}. Connect email service later to send tokens.`
      : "Enter a valid email to continue.",
  });
}

export async function deleteAccount(req, res) {
  await removeRecord("users", req.user.id);
  await Promise.all(
    ["transactions", "budgets", "goals", "reminders", "predictions"].map(async (collection) => {
      const records = await readCollection(collection);
      const filtered = records.filter((item) => item.userId !== req.user.id);
      await writeCollection(collection, filtered);
    }),
  );
  return res.json({ message: "Account deleted successfully." });
}
