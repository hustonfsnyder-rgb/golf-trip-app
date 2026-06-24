"use client";

import React, { useState, useEffect } from "react";
import { useGolfData } from "@/hooks/useGolfData";
import { ScheduleView } from "@/components/schedule/ScheduleView";
import { PlayersView } from "@/components/players/PlayersView";
import { EntryView } from "@/components/entry/EntryView";
import { LeaderboardsView } from "@/components/leaderboards/LeaderboardsView";
import { StatsView } from "@/components/stats/StatsView";
import { BottomNav } from "@/components/BottomNav";
import { YearSelector } from "@/components/YearSelector";
import { DataToolbar } from "@/components/DataToolbar";
import { RoundSelector } from "@/components/RoundSelector";
import { PWAInstall } from "@/components/PWAInstall";

type View = "schedule" | "entry" | "leaderboards" | "stats" | "players";

export default function GolfGetawayApp() {
  const [currentView, setCurrentView] = useState<View>("schedule");
  const [selectedRoundId, setSelectedRoundId] = useState<string | null>(null);

  // Register minimal service worker for PWA offline support
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const golfData = useGolfData();

  const { data, currentYear, setCurrentYear } = golfData;

  const currentTrip = data.trips[currentYear];

  // Pick a default round for entry views if none selected
  const activeRoundId = selectedRoundId || currentTrip?.rounds?.[0]?.id || null;

  const handleNavigate = (view: View, roundId?: string) => {
    if (roundId) setSelectedRoundId(roundId);
    setCurrentView(view);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-white shadow-sm">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Timmy's Golf Getaway 2026</h1>
            <p className="text-xs text-slate-500">White tees</p>
          </div>
          <div className="flex items-center gap-2">
            <YearSelector
              currentYear={currentYear}
              years={Object.keys(data.trips)}
              onChange={setCurrentYear}
              onNewYear={() => golfData.createNewYear()}
            />
            <DataToolbar
              onExport={() => golfData.exportData()}
              onImport={(json) => golfData.importData(json)}
              onReset={() => golfData.resetCurrentYear()}
              onRandomize={golfData.randomizeTestData}
            />
            <PWAInstall />
          </div>
        </div>

        {/* Round quick selector (visible on entry views) */}
        {(currentView === "entry" || currentView === "leaderboards") && currentTrip && (
          <div className="border-t bg-slate-50 px-4 py-2">
            <RoundSelector
              rounds={currentTrip.rounds}
              selectedId={activeRoundId}
              onSelect={setSelectedRoundId}
            />
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto px-3 pb-20 pt-2">
        {currentView === "schedule" && (
          <ScheduleView
            trip={currentTrip}
            onNavigateToEntry={handleNavigate}
          />
        )}

        {currentView === "players" && (
          <PlayersView
            players={data.players}
            onAddPlayer={golfData.addPlayer}
            onUpdatePlayer={golfData.updatePlayer}
            onDeletePlayer={golfData.deletePlayer}
          />
        )}

        {currentView === "entry" && currentTrip && activeRoundId && (
          <EntryView
            roundId={activeRoundId}
            trip={currentTrip}
            players={data.players}
            onUpdateTeams={golfData.setTeamsForRound}
            onUpdateTeamScore={golfData.setTeamScore}
            onUpdateCTP={golfData.setCTP}
            onSetWinner={golfData.setRoundWinner}
          />
        )}

        {currentView === "leaderboards" && currentTrip && (
          <LeaderboardsView
            trip={currentTrip}
            players={data.players}
            year={currentYear}
          />
        )}

        {currentView === "stats" && currentTrip && (
          <StatsView
            trip={currentTrip}
            players={data.players}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav currentView={currentView} onNavigate={setCurrentView} />
    </div>
  );
}
