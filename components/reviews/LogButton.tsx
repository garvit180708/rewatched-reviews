"use client";

import { Plus } from "lucide-react";
import { openSearch } from "@/components/layout/SearchPalette";

export default function LogButton({ label = "Log a film" }: { label?: string }) {
  return (
    <button type="button" onClick={() => openSearch("log")} className="btn btn-primary">
      <Plus size={16} aria-hidden /> {label}
    </button>
  );
}
