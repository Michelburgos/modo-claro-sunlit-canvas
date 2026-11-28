export function LogoMark({ className = "size-12" }: { className?: string }) {
  return (
    <div className={`${className} grid place-items-center rounded-2xl bg-brand shadow-float`}>
      <svg viewBox="0 0 64 64" className="size-3/4" aria-hidden="true">
        <path d="M32 12c-8.3 0-15 6.5-15 14.6C17 37.5 32 52 32 52s15-14.5 15-25.4C47 18.5 40.3 12 32 12z" fill="white" />
        <rect x="29.5" y="19" width="5" height="12" rx="2.5" className="fill-primary" />
        <circle cx="32" cy="36" r="2.8" className="fill-primary" />
      </svg>
    </div>
  );
}
