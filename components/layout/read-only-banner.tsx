import React from "react";
import { Eye, ShieldCheck } from "lucide-react";

export function ReadOnlyBanner({ learnerName }: { learnerName?: string }) {
  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-xs sm:text-sm text-amber-800 dark:text-amber-300 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md">
      <div className="flex items-center space-x-2">
        <Eye className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>
          <strong className="font-semibold">Mentor Read-Only Access</strong>
          {learnerName ? ` — Reviewing ${learnerName}'s 12-Week AI Engineer Plan` : " — All modifications disabled."}
        </span>
      </div>
      <div className="flex items-center space-x-1 text-xs opacity-80 hidden sm:flex">
        <ShieldCheck className="h-3.5 w-3.5" />
        <span>Cryptographically verified share token</span>
      </div>
    </div>
  );
}
