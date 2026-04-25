export function StatusMessage({ type = "info", message }) {
  if (!message) return null;

  const styles = {
    info: "bg-sky-500/10 text-sky-500",
    success: "bg-emerald-500/10 text-emerald-500",
    error: "bg-rose-500/10 text-rose-500",
  };

  return <div className={`rounded-2xl px-4 py-3 text-sm ${styles[type]}`}>{message}</div>;
}
