import { MarketingPage } from "@/components/landing/marketing-page";

export default function FeaturesPage() {
  return (
    <MarketingPage
      title="Platform Features"
      description="A premium set of finance intelligence modules covering transactions, budgets, AI insights, subscriptions, reports, and reminders."
      sections={[
        {
          title: "Finance Core",
          body: "Track income, expenses, budgets, goals, bills, EMI, savings, monthly and yearly reports, and category-wise analysis with complete CRUD support.",
        },
        {
          title: "AI Layer",
          body: "Generate future expense predictions, overspending alerts, financial health scores, saving recommendations, and rule-based assistant responses using your transaction history.",
        },
        {
          title: "Premium Extras",
          body: "Import CSV statements, scan receipt placeholders, use voice expense entry, detect subscriptions, and run what-if analysis for smarter planning.",
        },
      ]}
    />
  );
}
