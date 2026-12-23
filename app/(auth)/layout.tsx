import { browse, posterUrl } from "@/lib/trakt";

export const dynamic = "force-dynamic";

/** Sign in and sign up share a tilted 3D wall of popular posters. */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const movies = await browse({ sort: "popular", limit: 24 }).catch(() => []);
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="self-center">{children}</div>
      <div aria-hidden className="relative hidden overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_30%)] [perspective:1100px] lg:block">
        <div className="absolute -inset-y-24 left-0 right-[-12%] grid grid-cols-4 gap-4 [transform:rotateX(18deg)_rotateY(-20deg)_rotateZ(7deg)_scale(1.12)]">
          {[0, 1, 2, 3].map((col) => (
            <div key={col} className="flex animate-drift flex-col gap-4 [animation-direction:alternate]" style={{ animationDuration: `${7 + col * 2}s`, marginTop: col % 2 ? 70 : 0 }}>
              {movies.filter((_, i) => i % 4 === col).map((m) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={m.imdbId} src={posterUrl(m.poster)} alt="" className="aspect-[2/3] w-full rounded-lg object-cover opacity-80" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
