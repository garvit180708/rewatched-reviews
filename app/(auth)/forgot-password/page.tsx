"use client";

import { useState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await requestPasswordReset({ email, redirectTo: "/reset-password" });
    setLoading(false);
    if (error) {
      setError(error.status === 429 ? "Too many tries. Wait a minute, then try again." : "Couldn't send the link. Try again.");
      return;
    }
    setSent(true);
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col px-6 py-20">
      <h1 className="page-title mb-4">{sent ? "Check your email" : "Forgot your password?"}</h1>

      {sent ? (
        <p role="status" className="text-smoke">
          If <span className="break-words text-white">{email}</span> has an account, a reset link is on its way. It works
          for one hour. If you don&apos;t see it, look in your spam folder.
        </p>
      ) : (
        <>
          <p className="mb-8 text-smoke">Enter the email you signed up with and we&apos;ll send you a link to choose a new one.</p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm text-smoke">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field"
              />
            </div>
            {error && <p role="alert" className="text-sm text-accent-soft">{error}</p>}
            <button type="submit" disabled={loading} className="mt-4 btn btn-primary">
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </form>
        </>
      )}

      <p className="mt-6 text-center text-sm text-smoke">
        <Link href="/sign-in" className="text-accent-soft hover:underline">Back to sign in</Link>
      </p>
    </div>
  );
}
