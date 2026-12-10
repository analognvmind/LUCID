export function LucidMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-secondary" />
      <circle cx="16" cy="16" r="8.5" fill="none" strokeWidth="2.5" className="stroke-primary" />
      <circle cx="16" cy="16" r="3" className="fill-primary" />
    </svg>
  );
}
