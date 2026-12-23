import type { Metadata } from "next";
import Link from "next/link";
import ResetPasswordForm from "@/components/profile/ResetPasswordForm";

export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;

  return (
    <div className="mx-auto flex max-w-sm flex-col px-6 py-20">
      {typeof token === "string" && token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <>
          <h1 className="page-title mb-4">This link has expired</h1>
          <p className="mb-8 text-smoke">Reset links work once, for one hour. Ask for a new one to carry on.</p>
          <Link href="/forgot-password" className="btn btn-primary">Send a new link</Link>
        </>
      )}
    </div>
  );
}
