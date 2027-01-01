"use client";

import { ReactNode, useState } from "react";
import { smallButton } from "@/components/quotes/parts";

export function Sure({ label, disabled, onSure }: { label: ReactNode; disabled: boolean; onSure: () => void }) {
  const [sure, setSure] = useState(false);
  return (
    <button type="button" disabled={disabled} className={`${smallButton} ${sure ? "border-primary" : ""}`} onBlur={() => setSure(false)}
      onClick={() => { if (sure) onSure(); setSure(!sure); }}>
      {sure ? "Tap again to confirm" : label}
    </button>
  );
}
