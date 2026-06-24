"use client";

import React, { useState } from "react";
import { Player, Team, TripData } from "@/lib/types";

interface Props {
  roundId: string;
  trip: TripData;
  players: Player[];
  onUpdateTeams: (roundId: string, teams: Team[]) => void;
}

export function TeamsManager({ roundId, trip, players, onUpdateTeams }: Props) {
  const teams = trip.teams[roundId] || [];

  const assignedIds = new Set(teams.flatMap((t) => t.playerIds));
  const unassigned = players.filter((p) => !assignedIds.has(p.id));

  const createTeam = () => {
    const newTeam: Team = {
      id: `t_${roundId}_${Date.now().toString(36)}`,
      playerIds: [],
    };
    onUpdateTeams(roundId, [...teams, newTeam]);
  };

  const assignPlayer = (playerId: string, targetTeamId: string) => {
    const updated = teams.map((team) => {
      // Remove from all other teams first
      let newIds = team.playerIds.filter((id) => id !== playerId);

      if (team.id === targetTeamId) {
        if (newIds.length >= 4) return { ...team, playerIds: newIds }; // prevent over 4
        newIds = [...newIds, playerId];
      }
      return { ...team, playerIds: newIds };
    });

    onUpdateTeams(roundId, updated);
  };

  const removeFromTeam = (playerId: string) => {
    const updated = teams.map((t) => ({
      ...t,
      playerIds: t.playerIds.filter((id) => id !== playerId),
    }));
    onUpdateTeams(roundId, updated);
  };

  const deleteTeam = (teamId: string) => {
    if (!confirm("Delete this team? Any players in it will go back to unassigned.")) return;
    const updated = teams.filter((t) => t.id !== teamId);
    onUpdateTeams(roundId, updated);
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div className="font-medium">Teams (exactly 4 per team)</div>
        <button
          onClick={createTeam}
          className="rounded bg-emerald-700 px-3 py-1 text-sm text-white active:bg-emerald-800"
        >
          + New Team
        </button>
      </div>

      {/* Teams */}
      <div className="space-y-3">
        {teams.length === 0 && <div className="text-sm text-slate-500">No teams yet. Create teams above.</div>}

        {teams.map((team, tIdx) => {
          const over = team.playerIds.length > 4;
          return (
            <div key={team.id} className="team-card rounded-lg border p-3">
              <div className="mb-2 flex items-center justify-between text-sm">
                <div className="font-semibold">Team {tIdx + 1}</div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs ${over ? "text-red-600" : "text-slate-500"}`}>
                    {team.playerIds.length}/4
                  </span>
                  <button
                    onClick={() => deleteTeam(team.id)}
                    className="text-xs text-red-500 hover:text-red-600 active:text-red-700"
                    title="Delete this team"
                  >
                    × Delete
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {team.playerIds.length === 0 && (
                  <span className="text-xs text-slate-400">Empty — tap players below to add</span>
                )}
                {team.playerIds.map((pid) => {
                  const p = players.find((pp) => pp.id === pid);
                  return (
                    <div
                      key={pid}
                      className="flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-sm"
                    >
                      {p?.name}
                      <button onClick={() => removeFromTeam(pid)} className="text-red-500">×</button>
                    </div>
                  );
                })}
              </div>

              {/* Add player controls */}
              <div className="mt-2 flex flex-wrap gap-1">
                {unassigned.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => assignPlayer(p.id, team.id)}
                    disabled={team.playerIds.length >= 4}
                    className="rounded-full bg-white px-2 py-0.5 text-xs ring-1 ring-slate-200 active:bg-emerald-50 disabled:opacity-40"
                  >
                    + {p.name}
                  </button>
                ))}
                {unassigned.length === 0 && (
                  <span className="text-xs text-slate-400">All players assigned</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Unassigned players quick pool - now fully actionable */}
      {unassigned.length > 0 && (
        <div className="mt-4">
          <div className="mb-1 text-xs font-medium text-slate-500">Unassigned players (tap team to assign)</div>
          <div className="flex flex-wrap gap-1.5">
            {unassigned.map((p) => (
              <div key={p.id} className="flex items-center gap-1 rounded bg-amber-50 px-2 py-1 text-sm">
                {p.name}
                {teams.map((t, ti) => (
                  <button
                    key={t.id}
                    onClick={() => assignPlayer(p.id, t.id)}
                    disabled={t.playerIds.length >= 4}
                    className="ml-0.5 rounded border bg-white px-1.5 py-0 text-[10px] font-medium active:bg-emerald-50 disabled:opacity-40"
                    title={`Assign to Team ${ti + 1}`}
                  >
                    T{ti + 1}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
