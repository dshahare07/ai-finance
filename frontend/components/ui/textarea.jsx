import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        "surface min-h-28 w-full rounded-2xl px-4 py-3 text-sm outline-none transition focus:border-[var(--primary)]",
        className,
      )}
      {...props}
    />
  );
}
