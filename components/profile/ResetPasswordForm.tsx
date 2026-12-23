"use client";

import { useState } from "react";
import Link from "next/link";
import { resetPassword } from "@/lib/auth-client";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== again) {
      setError("The two passwords don't match.");
      return;
    }
    setError(null);
    setLoading(true);
    const { error } = await resetPassword({ newPassword: password, token });
    setLoading(false);
    if (error) {
      setError(error.code === "INVALID_TOKEN" ? "This link has expired or was already used." : error.message ?? "Couldn't save your password. Try again.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <>
        <h1 className="page-title mb-4">Password changed</h1>
        <p role="status" className="mb-8 text-smoke">You&apos;ve been signed out everywhere. Sign in with your new password.</p>
        <Link href="/sign-in" className="btn btn-primary">Sign in</Link>
      </>
    );
  }

  return (
    <>
      <h1 className="page-title mb-8">Choose a new password</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm text-smoke">New password (at least 8 characters)</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="again" className="mb-1.5 block text-sm text-smoke">Type it again</label>
          <input
            id="again"
            type="password"
            autoComplete="new-password"
            required
            value={again}
            onChange={(e) => setAgain(e.target.value)}
            className="field"
          />
        </div>
        {error && <p role="alert" className="text-sm text-accent-soft">{error}</p>}
        <button type="submit" disabled={loading} className="mt-4 btn btn-primary">
          {loading ? "Saving…" : "Save new password"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-smoke">
        <Link href="/forgot-password" className="text-accent-soft hover:underline">Send a new link</Link>
      </p>
    </>
  );
}
