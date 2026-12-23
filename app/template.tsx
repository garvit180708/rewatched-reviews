// Re-mounts on every navigation, so each page fades up when you open it.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-rise-in">{children}</div>;
}
