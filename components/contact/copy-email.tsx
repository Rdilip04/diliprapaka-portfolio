"use client";

import { useState } from "react";
import { EMAIL } from "@/lib/contact";
import { announce } from "@/lib/island";

type Status = "idle" | "copied" | "failed";
const LABEL: Record<Status, string> = { idle: "Copy email", copied: "Copied", failed: "Select it above to copy" };

export function CopyEmail() {
  const [status, setStatus] = useState<Status>("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setStatus("copied");
      announce("Email copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2400);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-12 min-w-36 items-center justify-center rounded-full bg-ink px-7 text-base font-medium text-paper transition-[scale,background-color] duration-150 hover:bg-cobalt-ink active:scale-[0.97]"
    >
      <span aria-live="polite">{LABEL[status]}</span>
    </button>
  );
}
