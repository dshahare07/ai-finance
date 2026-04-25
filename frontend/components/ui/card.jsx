import { cn } from "@/lib/utils";

export function Card({ className, ...props }) {
  return <div className={cn("glass rounded-3xl p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]", className)} {...props} />;
}

export function CardHeader({ className, ...props }) {
  return <div className={cn("mb-4 flex items-start justify-between gap-3", className)} {...props} />;
}

export function CardTitle({ className, ...props }) {
  return <h3 className={cn("text-lg font-semibold", className)} {...props} />;
}

export function CardDescription({ className, ...props }) {
  return <p className={cn("text-sm text-muted", className)} {...props} />;
}
