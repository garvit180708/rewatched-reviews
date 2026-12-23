/** Heading for a section, or for a whole page with `page`. */
export function SectionTitle({ children, subtitle, page }: { children: React.ReactNode; subtitle?: string; page?: boolean }) {
  return (
    <div className={page ? "mb-8" : "mb-5"}>
      {page ? <h1 className="page-title">{children}</h1> : <h2 className="text-xl font-semibold text-bone">{children}</h2>}
      {subtitle && <p className={`max-w-[60ch] text-smoke ${page ? "mt-3 text-base" : "mt-1 text-sm"}`}>{subtitle}</p>}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line-strong bg-reel/50 px-6 py-14 text-center">
      <p className="text-lg font-semibold text-bone">{title}</p>
      {body && <p className="mx-auto mt-2 max-w-[48ch] text-sm text-smoke">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Pill({ children }: { children: React.ReactNode }) {
  return <span className="whitespace-nowrap rounded-md bg-bone/10 px-2.5 py-1 text-xs text-bone/90">{children}</span>;
}
