import { clsx } from "@/utils/format";

interface Props {
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function LoadingSpinner({
  label = "Loading market data…",
  className,
  size = "md",
}: Props) {
  const dim =
    size === "sm" ? "h-5 w-5 border-2" : size === "lg" ? "h-12 w-12 border-4" : "h-8 w-8 border-3";

  return (
    <div
      className={clsx(
        "flex flex-col items-center justify-center gap-3 py-12 text-terminal-muted",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div
        className={clsx(
          dim,
          "animate-spin rounded-full border-terminal-accent border-t-transparent"
        )}
      />
      {label && <p className="text-sm font-medium tracking-wide">{label}</p>}
    </div>
  );
}
