import { cn } from "@/lib/utils";

export function Select({ className, children, ...props }) {
  return (
    <select
      className={cn(
        "surface h-11 w-full rounded-2xl px-4 text-sm outline-none transition focus:border-[var(--primary)]",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
