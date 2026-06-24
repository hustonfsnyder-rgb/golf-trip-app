"use client";

import React from "react";
import { Calendar, Users, ClipboardList, Trophy, BarChart3 } from "lucide-react";

type View = "schedule" | "players" | "entry" | "leaderboards" | "stats";

interface Props {
  currentView: View;
  onNavigate: (view: View) => void;
}

const navItems: { key: View; label: string; Icon: any }[] = [
  { key: "schedule", label: "Schedule", Icon: Calendar },
  { key: "entry", label: "Entry", Icon: ClipboardList },
  { key: "leaderboards", label: "Boards", Icon: Trophy },
  { key: "stats", label: "Stats", Icon: BarChart3 },
  { key: "players", label: "Players", Icon: Users },
];

export function BottomNav({ currentView, onNavigate }: Props) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-50 flex w-full max-w-lg -translate-x-1/2 border-t bg-white px-1 py-1 shadow-lg">
      {navItems.map(({ key, label, Icon }) => {
        const active = currentView === key;
        return (
          <button
            key={key}
            onClick={() => onNavigate(key)}
            className={`flex flex-1 flex-col items-center justify-center rounded-lg py-1 text-xs tap-target ${
              active
                ? "bg-emerald-100 text-emerald-800"
                : "text-slate-500 active:bg-slate-100"
            }`}
          >
            <Icon className="h-5 w-5" />
            <span className="mt-0.5 font-medium">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
