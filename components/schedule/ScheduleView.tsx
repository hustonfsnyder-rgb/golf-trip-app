"use client";

import React from "react";
import { TripData } from "@/lib/types";
import { Clock, ExternalLink } from "lucide-react";

interface Props {
  trip: TripData | undefined;
  onNavigateToEntry: (view: any, roundId: string) => void;
}

export function ScheduleView({ trip, onNavigateToEntry }: Props) {
  if (!trip) return <div>Loading rounds...</div>;

  return (
    <div className="space-y-3">
      <div className="mb-1">
        <h2 className="text-xl font-semibold">Schedule • White Tees</h2>
        <p className="text-sm text-slate-500">6 rounds — July 16-18, 2026</p>
      </div>

      {trip.rounds.map((round, idx) => {
        const teams = trip.teams[round.id] || [];
        const teamCount = teams.length;
        const hasScores = (trip.teamScores[round.id] || []).length > 0;
        const hasWinner = !!trip.roundWinners[round.id];

        return (
          <div key={round.id} className="round-card rounded-xl border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-emerald-700 font-medium">Round {idx + 1}</div>
                <div className="flex items-start gap-2">
                  <div>
                    <div className="text-lg font-semibold leading-tight">{round.course}</div>
                    {round.resortName && (
                      <div className="text-xs text-slate-500 leading-none -mt-0.5">{round.resortName}</div>
                    )}
                  </div>
                  {round.scorecardUrl && (
                    <a
                      href={round.scorecardUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 hover:bg-emerald-200 active:bg-emerald-300 mt-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Scorecard <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                  <Clock className="h-4 w-4" />
                  {round.date} • First tee {round.firstTee}
                </div>
                {round.whiteYards && round.courseRating && round.slopeRating && (
                  <div className="mt-1 text-xs text-slate-600">
                    <span className="font-medium">White tees:</span> {round.whiteYards} yds • {round.courseRating} / {round.slopeRating}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <div className="rounded bg-slate-100 px-2 py-0.5">
                {teamCount} team{teamCount !== 1 ? "s" : ""} set
              </div>
              {hasScores && (
                <div className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-700">Scores entered</div>
              )}
              {hasWinner && (
                <div className="rounded bg-amber-100 px-2 py-0.5 text-amber-700">Winner set</div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
              <button
                onClick={() => onNavigateToEntry("entry", round.id)}
                className="rounded-lg border py-2 active:bg-slate-50"
              >
                Teams
              </button>
              <button
                onClick={() => onNavigateToEntry("entry", round.id)}
                className="rounded-lg border py-2 active:bg-slate-50"
              >
                Scores
              </button>
              <button
                onClick={() => onNavigateToEntry("entry", round.id)}
                className="rounded-lg border py-2 active:bg-slate-50"
              >
                CTP
              </button>
            </div>
          </div>
        );
      })}

      <div className="pt-4 text-center text-xs text-slate-400">
        Tap any round to jump straight into team / score / CTP entry.
      </div>
    </div>
  );
}
