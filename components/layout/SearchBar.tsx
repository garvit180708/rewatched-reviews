"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SearchIcon } from "@/components/ui/Icons";

export default function SearchBar({
  defaultValue,
}: {
  defaultValue?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    router.push(`/search?q=${encodeURIComponent(value.trim())}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-14 w-full max-w-xl items-center gap-2 rounded-xl border border-line-strong bg-reel p-2 transition-colors focus-within:border-ash"
    >
      <SearchIcon className="ml-2 shrink-0 text-ash" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search films and series"
        aria-label="Search films and series"
        className="w-full bg-transparent text-base text-bone placeholder:text-ash focus:outline-none"
      />
      <button
        type="submit"
        className="h-full shrink-0 rounded-lg bg-accent px-4 text-sm font-medium text-bone transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98]"
      >
        Search
      </button>
    </form>
  );
}
