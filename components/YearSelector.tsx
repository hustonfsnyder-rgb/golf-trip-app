"use client";

import React from "react";

interface Props {
  currentYear: string;
  years: string[];
  onChange: (year: string) => void;
  onNewYear: () => void;
}

export function YearSelector({ currentYear, years, onChange, onNewYear }: Props) {
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <select
        value={currentYear}
        onChange={(e) => onChange(e.target.value)}
        className="rounded border border-slate-300 bg-white px-2 py-1 text-sm font-medium"
      >
        {years.length > 0 ? (
          years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))
        ) : (
          <option value={currentYear}>{currentYear}</option>
        )}
      </select>
      <button
        onClick={onNewYear}
        className="rounded bg-slate-800 px-2 py-1 text-xs text-white active:bg-black"
        title="Start next year"
      >
        + Year
      </button>
    </div>
  );
}
