"use client";

import React from "react";
import { Player, TripData } from "@/lib/types";
import {
  computeIndividualLeaderboard,
  computeDayLeaders,
  getWeekendTeamExtremes,
} from "@/lib/calculations";

interface Props {
  trip: TripData;
  players: Player[];
}

export function StatsView({ trip, players }: Props) {
  const lb = computeIndividualLeaderboard(trip, players);
  const dayLeaders = computeDayLeaders(trip, players);
  const extremes = getWeekendTeamExtremes(trip, players);

  const totalRoundWins = lb.reduce((sum, e) => sum + e.roundsWon, 0);

  const formatShortDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    } catch {
      return dateStr;
    }
  };

  const getRoundLabel = (roundId: string) => {
    const idx = trip.rounds.findIndex((r) => r.id === roundId);
    return idx >= 0 ? `R${idx + 1}` : "";
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Quick Stats</h2>
      </div>

      {/* Day leaders + weekend extremes */}
      <div className="space-y-3">
        <div className="rounded-xl border p-3">
          <div className="text-sm font-semibold mb-2">Day Leaders</div>
          {dayLeaders.length === 0 ? (
            <div className="text-sm text-slate-500">No day data yet.</div>
          ) : (
            <div className="space-y-1 text-sm">
              {dayLeaders.map((dl, i) => (
                <div key={i} className="flex justify-between">
                  <span>
                    {dl.label} <span className="text-slate-500">({formatShortDate(dl.date)})</span>
                  </span>
                  <span className="font-medium tabular-nums">
                    {dl.leader} — {dl.strokes || "—"}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="text-[10px] text-slate-500 mt-1">Lowest combined strokes after the day's rounds</div>
        </div>

        <div className="rounded-xl border p-3">
          <div className="text-sm font-semibold mb-2">Weekend Team Score Extremes</div>
          {(!extremes.lowest && !extremes.highest) ? (
            <div className="text-sm text-slate-500">Enter some team scores to see extremes.</div>
          ) : (
            <div className="space-y-2 text-sm">
              {extremes.lowest && (
                <div>
                  <div className="font-medium text-emerald-700">Lowest team score</div>
                  <div className="tabular-nums">{extremes.lowest.score} — {getRoundLabel(extremes.lowest.roundId)} {extremes.lowest.course}</div>
                  <div className="text-xs text-slate-600">{extremes.lowest.members.join(" • ")}</div>
                </div>
              )}
              {extremes.highest && (
                <div>
                  <div className="font-medium text-rose-700">Highest team score</div>
                  <div className="tabular-nums">{extremes.highest.score} — {getRoundLabel(extremes.highest.roundId)} {extremes.highest.course}</div>
                  <div className="text-xs text-slate-600">{extremes.highest.members.join(" • ")}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {lb.length === 0 && <p className="text-sm">Play some rounds to see stats.</p>}

      <div className="grid grid-cols-1 gap-3">
        {lb.map((entry) => (
          <div key={entry.player.id} className="rounded-xl border p-3">
            <div className="font-medium">{entry.player.name}</div>
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              <div>Total strokes</div>
              <div className="text-right font-semibold tabular-nums">{entry.totalStrokes || "—"}</div>

              <div>Rounds won</div>
              <div className="text-right tabular-nums">{entry.roundsWon}</div>

              <div>CTP earnings</div>
              <div className="text-right tabular-nums">${entry.ctpEarnings}</div>

              <div>Par 3s won</div>
              <div className="text-right tabular-nums">{entry.par3sWon}</div>

              <div>Par 4s won</div>
              <div className="text-right tabular-nums">{entry.par4sWon}</div>

              <div>Par 5s won</div>
              <div className="text-right tabular-nums">{entry.par5sWon}</div>

              <div>Round bonuses</div>
              <div className="text-right tabular-nums">${entry.roundWinBonus}</div>

              <div>Unclaimed share</div>
              <div className="text-right tabular-nums">${entry.unclaimedShare}</div>

              <div>Placement payout</div>
              <div className="text-right font-semibold tabular-nums">${entry.placementPayout}</div>

              <div className="font-semibold">Total money</div>
              <div className="text-right font-semibold tabular-nums">${entry.totalMoney}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-[11px] text-slate-500">
        GIR / Fairways / Putts / Scrambles are placeholders — expand later.
        <br />Current year has {totalRoundWins} total round win(s) assigned.
      </div>
    </div>
  );
}
