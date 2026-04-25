import { MarketingPage } from "@/components/landing/marketing-page";

export default function HowItWorksPage() {
  return (
    <MarketingPage
      title="How It Works"
      description="The workflow is intentionally straightforward so users can capture spending quickly and still benefit from advanced analytics."
      sections={[
        {
          title: "Capture Data",
          body: "Users add income, expenses, budgets, reminders, and goals through responsive forms, CSV import, receipt scan placeholders, or voice expense entry.",
        },
        {
          title: "Analyze Behavior",
          body: "The backend aggregates user-wise data, calculates balances, budget usage, category reports, trends, and the AI financial health score.",
        },
        {
          title: "Take Action",
          body: "Predictions, alerts, and reports guide users toward better savings, controlled category spending, and improved financial discipline month over month.",
        },
      ]}
    />
  );
}
