import PDFDocument from "pdfkit";
import { buildCategoryBreakdown, buildMonthlySeries, sumAmounts } from "../utils/analytics.js";
import { readCollection } from "../utils/fileDb.js";

async function getUserReportData(userId) {
  const [transactions, budgets, predictions] = await Promise.all([
    readCollection("transactions"),
    readCollection("budgets"),
    readCollection("predictions"),
  ]);

  const userTransactions = transactions.filter((item) => item.userId === userId);
  const income = userTransactions.filter((item) => item.type === "income");
  const expense = userTransactions.filter((item) => item.type === "expense");
  const totalIncome = sumAmounts(income);
  const totalExpense = sumAmounts(expense);
  const highestCategory = buildCategoryBreakdown(userTransactions).sort((a, b) => b.value - a.value)[0];

  return {
    transactions: userTransactions,
    budgets: budgets.filter((item) => item.userId === userId),
    predictions: predictions.filter((item) => item.userId === userId),
    totalIncome,
    totalExpense,
    savings: totalIncome - totalExpense,
    highestCategory,
    monthlySeries: buildMonthlySeries(userTransactions),
  };
}

export async function monthlyReport(req, res) {
  return res.json(await getUserReportData(req.user.id));
}

export async function yearlyReport(req, res) {
  return res.json(await getUserReportData(req.user.id));
}

export async function categoryReport(req, res) {
  const data = await getUserReportData(req.user.id);
  return res.json(buildCategoryBreakdown(data.transactions));
}

export async function downloadPdf(req, res) {
  const data = await getUserReportData(req.user.id);
  const prediction = data.predictions.at(-1);
  const doc = new PDFDocument({ margin: 40 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=finance-report.pdf");
  doc.pipe(res);

  doc.fontSize(20).text("AI Powered Personal Finance Report");
  doc.moveDown();
  doc.fontSize(12).text(`Total Income: ${data.totalIncome.toFixed(2)}`);
  doc.text(`Total Expense: ${data.totalExpense.toFixed(2)}`);
  doc.text(`Savings: ${data.savings.toFixed(2)}`);
  doc.text(`Highest Spending Category: ${data.highestCategory?.name || "N/A"}`);
  doc.moveDown();
  doc.text("Monthly Trend");
  data.monthlySeries.forEach((item) => {
    doc.text(`${item.month}: Income ${item.income.toFixed(2)} | Expense ${item.expense.toFixed(2)}`);
  });
  doc.moveDown();
  doc.text("AI Suggestions");
  (prediction?.suggestions || ["Generate AI prediction to include suggestions."]).forEach((item) => {
    doc.text(`- ${item}`);
  });

  doc.end();
}

export async function exportCsv(req, res) {
  const data = await getUserReportData(req.user.id);
  const header = "date,type,category,amount,note,paymentMode";
  const rows = data.transactions.map((item) =>
    [item.date, item.type, item.category, item.amount, item.note || "", item.paymentMode || ""].join(","),
  );

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=transactions.csv");
  return res.send([header, ...rows].join("\n"));
}
