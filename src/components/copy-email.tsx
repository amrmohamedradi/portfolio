"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy email");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied");
    } catch {
      setLabel("Select it to copy");
    }
    setTimeout(() => setLabel("Copy email"), 2000);
  }

  return (
    <button type="button" onClick={copy} aria-live="polite" className="btn btn-main min-w-36">
      {label}
    </button>
  );
}
