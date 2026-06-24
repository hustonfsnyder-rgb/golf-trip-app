"use client";

import React, { useState } from "react";
import { Player, TripData } from "@/lib/types";
import { TeamsManager } from "./TeamsManager";
import { ScoreEntry } from "./ScoreEntry";
import { CTPTracker } from "./CTPTracker";

interface Props {
  roundId: string;
  trip: TripData;
  players: Player[];
  onUpdateTeams: (roundId: string, teams: any) => void;
  onUpdateTeamScore: (roundId: string, teamId: string, front: number, back: number) => void;
  onUpdateCTP: (roundId: string, hole: number, playerId: string | null, par: 3 | 4 | 5) => void;
  onSetWinner: (roundId: string, teamId: string | null) => void;
}

type SubTab = "teams" | "scores" | "ctp";

export function EntryView(props: Props) {
  const [tab, setTab] = useState<SubTab>("teams");

  return (
    <div>
      <div className="mb-3 flex rounded-lg bg-slate-100 p-1 text-sm">
        {(["teams", "scores", "ctp"] as SubTab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-md py-1.5 font-medium capitalize ${
              tab === t ? "bg-white shadow" : "text-slate-600"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "teams" && (
        <TeamsManager
          roundId={props.roundId}
          trip={props.trip}
          players={props.players}
          onUpdateTeams={props.onUpdateTeams}
        />
      )}

      {tab === "scores" && (
        <ScoreEntry
          roundId={props.roundId}
          trip={props.trip}
          players={props.players}
          onUpdateTeamScore={props.onUpdateTeamScore}
          onSetWinner={props.onSetWinner}
        />
      )}

      {tab === "ctp" && (
        <CTPTracker
          roundId={props.roundId}
          trip={props.trip}
          players={props.players}
          onUpdateCTP={props.onUpdateCTP}
        />
      )}

      <div className="h-8" />
    </div>
  );
}
