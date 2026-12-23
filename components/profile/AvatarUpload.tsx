"use client";

import HoldToDelete from "@/components/ui/HoldToDelete";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const TARGET_SIZE = 200;

function resizeToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = TARGET_SIZE;
        canvas.height = TARGET_SIZE;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas not supported"));

        // center-crop to a square before scaling down
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, TARGET_SIZE, TARGET_SIZE);

        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.onerror = () => reject(new Error("Couldn't read that image"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Couldn't read that file"));
    reader.readAsDataURL(file);
  });
}

export default function AvatarUpload({ currentImage }: { currentImage?: string | null }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const dataUrl = await resizeToDataUrl(file);
      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });
      if (!res.ok) throw new Error("Upload failed");
      router.refresh();
    } catch (err: any) {
      setError(err.message ?? "Something went wrong.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove() {
    setUploading(true);
    await fetch("/api/profile/avatar", { method: "DELETE" });
    setUploading(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
        id="avatar-input"
      />
      <label
        htmlFor="avatar-input"
        className="cursor-pointer rounded-lg border border-line-strong px-4 py-1.5 text-sm text-bone transition-colors hover:border-ash hover:text-accent-soft"
      >
        {uploading ? "Uploading…" : currentImage ? "Change avatar" : "Upload avatar"}
      </label>
      {currentImage && (
        <HoldToDelete label="Hold to remove" what="your profile picture" onDelete={handleRemove} />
      )}
      {error && <p className="text-xs text-accent-soft">{error}</p>}
    </div>
  );
}
