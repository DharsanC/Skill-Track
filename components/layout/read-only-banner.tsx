import React from "react";
import { Eye, ShieldCheck } from "lucide-react";

export function ReadOnlyBanner({ learnerName }: { learnerName?: string }) {
  return (
    <div className="bg-[var(--black)] text-[var(--white)] border-b-2 border-[var(--black)] px-4 sm:px-6 py-3 text-[14px] leading-[1.4] flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-2 min-w-0">
        <Eye className="h-4 w-4 shrink-0" strokeWidth={1.75} />
        <span className="truncate">
          <strong className="font-bold">Mentor Read-Only Access</strong>
          {learnerName
            ? ` — Reviewing ${learnerName}'s 12-Week AI Engineer Plan`
            : " — All modifications disabled."}
        </span>
      </div>
      <div className="hidden sm:flex items-center gap-2 text-[12px] shrink-0">
        <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
        <span>Verified share token</span>
      </div>
    </div>
  );
}
