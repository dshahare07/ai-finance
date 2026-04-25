import { Card } from "@/components/ui/card";

export function MarketingPage({ title, description, sections }) {
  return (
    <div className="page-shell py-14">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--primary)]">Project Overview</p>
        <h1 className="mt-4 text-4xl font-bold">{title}</h1>
        <p className="mt-4 text-lg text-muted">{description}</p>
      </div>
      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {sections.map((section) => (
          <Card key={section.title} className="rounded-[30px]">
            <h3 className="text-xl font-semibold">{section.title}</h3>
            <p className="mt-3 text-sm leading-7 text-muted">{section.body}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
