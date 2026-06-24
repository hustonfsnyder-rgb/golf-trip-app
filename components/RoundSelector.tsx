"use client";

import React from "react";
import { Round } from "@/lib/types";

interface Props {
  rounds: Round[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function RoundSelector({ rounds, selectedId, onSelect }: Props) {
  if (!rounds.length) return null;

  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1 text-sm">
      {rounds.map((r, idx) => {
        const active = r.id === selectedId;
        return (
          <button
            key={r.id}
            onClick={() => onSelect(r.id)}
            className={`whitespace-nowrap rounded-full px-3 py-1 tap-target text-xs font-medium ${
              active
                ? "bg-emerald-700 text-white"
                : "bg-slate-200 text-slate-700 active:bg-slate-300"
            }`}
          >
            R{idx + 1}: {r.course}
          </button>
        );
      })}
    </div>
  );
}
