"use client";

import React from "react";
import { Player, TripData, Team } from "@/lib/types";
import { getTeamTotal } from "@/lib/calculations";

interface Props {
  roundId: string;
  trip: TripData;
  players: Player[];
  onUpdateTeamScore: (roundId: string, teamId: string, front: number, back: number) => void;
  onSetWinner: (roundId: string, teamId: string | null) => void;
}

export function ScoreEntry({ roundId, trip, players, onUpdateTeamScore, onSetWinner }: Props) {
  const teams: Team[] = trip.teams[roundId] || [];
  const scores = trip.teamScores[roundId] || [];
  const currentWinner = trip.roundWinners[roundId];

  const getScore = (teamId: string) => scores.find((s) => s.teamId === teamId) || { front9: 0, back9: 0 };

  return (
    <div className="space-y-5">
      <div>
        <div className="font-medium mb-1">Team Scores (Front 9 + Back 9)</div>
        <p className="text-xs text-slate-500">Lowest total wins the round.</p>
      </div>

      {teams.length === 0 && <p className="text-sm text-amber-600">Assign teams first in the Teams tab.</p>}

      {teams.map((team, idx) => {
        const sc = getScore(team.teamId || team.id);
        const total = getTeamTotal(sc as any);
        const isWinner = team.id === currentWinner;

        const teamPlayers = team.playerIds
          .map((pid) => players.find((p) => p.id === pid)?.name)
          .filter(Boolean)
          .join(", ");

        return (
          <div key={team.id} className={`rounded-xl border p-3 ${isWinner ? "border-emerald-600 bg-emerald-50" : "bg-white"}`}>
            <div className="text-sm font-medium">Team {idx + 1} • {teamPlayers || "No players"}</div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="text-xs">
                Front 9
                <input
                  type="number"
                  value={sc.front9 || ""}
                  onChange={(e) => onUpdateTeamScore(roundId, team.id, Number(e.target.value), sc.back9)}
                  className="mt-1 w-full rounded border p-2 text-xl font-semibold"
                  placeholder="0"
                />
              </label>
              <label className="text-xs">
                Back 9
                <input
                  type="number"
                  value={sc.back9 || ""}
                  onChange={(e) => onUpdateTeamScore(roundId, team.id, sc.front9, Number(e.target.value))}
                  className="mt-1 w-full rounded border p-2 text-xl font-semibold"
                  placeholder="0"
                />
              </label>
            </div>

            <div className="mt-2 flex items-center justify-between text-sm">
              <div>Total: <span className="font-semibold">{total}</span></div>
              {isWinner && <span className="rounded bg-emerald-600 px-2 py-0.5 text-xs text-white">WINNER</span>}
            </div>
          </div>
        );
      })}

      {/* Round winner override */}
      <div className="rounded-lg border bg-white p-3">
        <div className="text-sm font-medium mb-1">Winning Team (auto-set to lowest; override as needed)</div>
        <select
          value={currentWinner || ""}
          onChange={(e) => onSetWinner(roundId, e.target.value || null)}
          className="w-full rounded border p-2 text-sm"
        >
          <option value="">Auto / Not set (for ties use manual)</option>
          {teams.map((t, i) => (
            <option key={t.id} value={t.id}>Team {i + 1}</option>
          ))}
        </select>
        <p className="mt-1 text-xs text-slate-500">Unclaimed CTP money goes to this team. $10 bonus per person too.</p>
      </div>
    </div>
  );
}
