export default function Avatar({ user, className = "h-8 w-8 text-sm" }: { user: { name: string; image?: string | null }; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-velvet font-semibold text-bone ${className}`}>
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden>{user.name?.[0]?.toUpperCase() ?? "?"}</span>
      )}
    </span>
  );
}
