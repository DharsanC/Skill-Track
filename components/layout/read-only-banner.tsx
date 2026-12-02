import React from "react";
import { Eye, ShieldCheck } from "lucide-react";

export function ReadOnlyBanner({ learnerName }: { learnerName?: string }) {
  return (
    <div className="bg-surface-alt border-b border-border px-4 py-2.5 text-xs sm:text-sm text-foreground flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-2 min-w-0">
        <Eye className="h-4 w-4 text-text-secondary shrink-0" />
        <span className="truncate">
          <strong className="font-semibold">Mentor Read-Only Access</strong>
          {learnerName
            ? ` — Reviewing ${learnerName}'s 12-Week AI Engineer Plan`
            : " — All modifications disabled."}
        </span>
      </div>
      <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
        <ShieldCheck className="h-3.5 w-3.5" />
        <span>Cryptographically verified share token</span>
      </div>
    </div>
  );
}
