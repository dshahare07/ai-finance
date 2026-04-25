import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function DashboardPageShell({ title, description, children, action }) {
  return (
    <div className="space-y-5">
      <Card className="rounded-[32px]">
        <CardHeader className="mb-0">
          <div>
            <CardTitle className="text-2xl">{title}</CardTitle>
            <CardDescription className="mt-2">{description}</CardDescription>
          </div>
          {action}
        </CardHeader>
      </Card>
      {children}
    </div>
  );
}
