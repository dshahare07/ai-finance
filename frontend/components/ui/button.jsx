import { cn } from "@/lib/utils";

export function Button({ className, variant = "default", ...props }) {
  const styles = {
    default: "bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90",
    secondary: "bg-[var(--secondary)] text-[var(--foreground)] hover:opacity-90",
    outline: "border border-[var(--border)] bg-transparent hover:bg-white/5",
    danger: "bg-[var(--danger)] text-white hover:opacity-90",
  };

  return (
    <button
      type={props.type || "button"}
      className={cn(
        "inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}
