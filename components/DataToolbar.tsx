"use client";

import React from "react";
import { Download, Upload, RefreshCw, Dices } from "lucide-react";
import { showToast } from "./Toaster";

interface Props {
  onExport: () => void;
  onImport: (json: string) => boolean;
  onReset: () => void;
  onRandomize?: () => void;
}

export function DataToolbar({ onExport, onImport, onReset, onRandomize }: Props) {
  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        const ok = onImport(text);
        if (ok) showToast("Data imported successfully");
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={onExport}
        className="rounded p-1.5 text-slate-600 active:bg-slate-100"
        title="Export JSON backup"
      >
        <Download className="h-4 w-4" />
      </button>
      <button
        onClick={handleImport}
        className="rounded p-1.5 text-slate-600 active:bg-slate-100"
        title="Import JSON backup"
      >
        <Upload className="h-4 w-4" />
      </button>
      <button
        onClick={onReset}
        className="rounded p-1.5 text-red-600 active:bg-red-50"
        title="Reset current year"
      >
        <RefreshCw className="h-4 w-4" />
      </button>
      {onRandomize && (
        <button
          onClick={onRandomize}
          className="rounded p-1.5 text-amber-600 active:bg-amber-100"
          title="Randomize test data (teams, scores 30-45, CTPs)"
        >
          <Dices className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
