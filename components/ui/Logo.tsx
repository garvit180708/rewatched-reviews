import Link from "next/link";

export function ReelIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* flat film reel: ring, hub and three holes in one solid color */}
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="1.75" fill="currentColor" />
      <circle cx="12" cy="6.5" r="1.75" fill="currentColor" />
      <circle cx="16.8" cy="14.75" r="1.75" fill="currentColor" />
      <circle cx="7.2" cy="14.75" r="1.75" fill="currentColor" />
    </svg>
  );
}

export default function Logo({
  className,
  iconClassName,
  showText = true,
}: {
  className?: string;
  iconClassName?: string;
  showText?: boolean;
}) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className ?? ""}`}>
      <ReelIcon className={iconClassName ?? "h-6 w-6 text-bone"} />
      {showText && (
        <span className="text-xl font-semibold leading-none tracking-tight text-bone">
          Rewatched
        </span>
      )}
    </Link>
  );
}
