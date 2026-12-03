import React from "react";
import { Eye, ShieldCheck } from "lucide-react";

export function ReadOnlyBanner({ learnerName }: { learnerName?: string }) {
  return (
    <div className="bg-[var(--status-warning-soft)] text-[var(--text-primary)] border-b border-[var(--status-warning-border)] px-4 sm:px-6 py-2.5 text-[13px] leading-[1.4] flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-2.5 min-w-0">
        <Eye className="h-4 w-4 shrink-0 text-[var(--status-warning)]" strokeWidth={2} />
        <span className="truncate">
          <strong className="font-semibold text-[var(--status-warning)]">Mentor Read-Only View</strong>
          {learnerName
            ? ` — Reviewing ${learnerName}'s 12-Week AI Engineer Plan`
            : " — All modifications are disabled."}
        </span>
      </div>
      <div className="hidden sm:flex items-center gap-1.5 text-[12px] font-medium text-[var(--status-warning)] shrink-0">
        <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
        <span>Verified share token</span>
      </div>
    </div>
  );
}
