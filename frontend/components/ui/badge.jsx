import { cn } from "@/lib/utils";

export function Badge({ className, tone = "neutral", ...props }) {
  const tones = {
    neutral: "bg-white/10 text-[var(--foreground)]",
    primary: "bg-[var(--secondary)] text-[var(--primary)]",
    success: "bg-emerald-500/15 text-emerald-500",
    warning: "bg-amber-500/15 text-amber-500",
    danger: "bg-rose-500/15 text-rose-500",
  };

  return (
    <span
      className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", tones[tone], className)}
      {...props}
    />
  );
}
