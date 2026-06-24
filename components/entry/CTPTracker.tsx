"use client";

import React, { useState } from "react";
import { Player, TripData, CTPEntry } from "@/lib/types";
import { getPayoutForPar } from "@/lib/constants";
import { getRoundParticipants } from "@/lib/calculations";
import { showToast } from "../Toaster";

interface Props {
  roundId: string;
  trip: TripData;
  players: Player[];
  onUpdateCTP: (roundId: string, hole: number, playerId: string | null, par: 3 | 4 | 5) => void;
}

const HOLES = Array.from({ length: 18 }, (_, i) => i + 1);

export function CTPTracker({ roundId, trip, players, onUpdateCTP }: Props) {
  const ctps: CTPEntry[] = trip.ctps[roundId] || [];
  const participants = getRoundParticipants(roundId, trip, players);
  const [openHole, setOpenHole] = useState<number | null>(null);

  const currentRound = trip.rounds.find((r) => r.id === roundId);
  const getParForHole = (hole: number): 3 | 4 | 5 => {
    const p = currentRound?.pars?.[hole - 1];
    return (p === 3 || p === 4 || p === 5) ? p : 4;
  };

  const getEntry = (hole: number) => ctps.find((c) => c.hole === hole);

  const mark = (hole: number, playerId: string | null, par: 3 | 4 | 5) => {
    onUpdateCTP(roundId, hole, playerId, par);
    setOpenHole(null);
    showToast(playerId ? "CTP recorded" : "Marked unclaimed");
  };

  return (
    <div>
      <div className="mb-3 text-sm font-medium">Closest to the Pin — every hole</div>
      <div className="hole-grid">
        {HOLES.map((hole) => {
          const entry = getEntry(hole);
          const par = getParForHole(hole);
          const payout = entry ? getPayoutForPar(entry.par) : getPayoutForPar(par);
          const winnerName = entry?.playerId
            ? participants.find((p) => p.id === entry.playerId)?.name || "?"
            : null;

          const isOpen = openHole === hole;

          return (
            <div
              key={hole}
              onClick={() => setOpenHole(isOpen ? null : hole)}
              className="tap-target cursor-pointer rounded-xl border bg-white p-2 text-center active:bg-emerald-50"
            >
              <div className="text-[10px] text-slate-500">Hole {hole}</div>
              <div className="font-semibold text-lg leading-none">{par}</div>

              <div className="mt-1 text-xs">
                {winnerName ? (
                  <span className="text-emerald-700">{winnerName}</span>
                ) : (
                  <span className="text-amber-600">Unclaimed ${payout}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Picker sheet (simple modal) */}
      {openHole !== null && (
        <div className="fixed inset-0 z-[80] flex items-end bg-black/40" onClick={() => setOpenHole(null)}>
          <div
            className="w-full max-w-lg rounded-t-2xl bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 text-base font-semibold">Hole {openHole} — CTP (Par {getParForHole(openHole)})</div>

            <div>
              <div className="mb-1 text-xs font-medium">Winner (or leave unclaimed)</div>
              <div className="grid grid-cols-2 gap-1.5 max-h-[240px] overflow-auto pr-1">
                {participants.length === 0 && (
                  <div className="text-xs text-slate-500 col-span-2">No players assigned to this round.</div>
                )}
                {participants.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      const par = getParForHole(openHole);
                      mark(openHole, p.id, par);
                    }}
                    className="rounded border bg-white py-2 text-sm active:bg-emerald-50"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  const par = getParForHole(openHole);
                  mark(openHole, null, par);
                }}
                className="flex-1 rounded bg-amber-100 py-2 text-sm active:bg-amber-200"
              >
                Mark Unclaimed
              </button>
              <button onClick={() => setOpenHole(null)} className="flex-1 rounded border py-2 text-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
