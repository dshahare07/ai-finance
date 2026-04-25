import { MarketingPage } from "@/components/landing/marketing-page";

export default function AboutPage() {
  return (
    <MarketingPage
      title="About the Project"
      description="An AI-powered personal finance platform that helps users track expenses, predict future spending, control budgets, and improve savings with smart financial insights."
      sections={[
        {
          title: "Problem Solved",
          body: "Many users track expenses in disconnected tools, which makes budgeting, goal setting, and forecasting difficult. This platform brings those workflows together in one intelligent dashboard.",
        },
        {
          title: "Built For Learning",
          body: "The project is structured like a production-grade fintech app while staying understandable for a final year presentation, demo, and viva explanation.",
        },
        {
          title: "Local First Today",
          body: "Data is stored locally for easy demo use now, while the backend structure is already organized for MongoDB and deeper AI model deployment later.",
        },
      ]}
    />
  );
}
