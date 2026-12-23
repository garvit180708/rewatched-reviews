import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-28 text-center">
      <h1 className="page-title">This scene was cut</h1>
      <p className="mt-4 text-smoke">The page doesn&apos;t exist, or it was moved.</p>
      <Link href="/films" className="btn btn-primary mt-8">Browse films</Link>
    </div>
  );
}
