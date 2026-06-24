import { AppData, TripData } from "./types";
import { DEFAULT_YEAR, INITIAL_ROUNDS_2026 } from "./constants";

const STORAGE_KEY = "golf-trip-data";

export function loadAppData(): AppData {
  if (typeof window === "undefined") {
    return getDefaultData();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();

    const parsed = JSON.parse(raw) as AppData;

    // Basic validation / migration
    if (!parsed.schemaVersion || !parsed.trips) {
      return getDefaultData();
    }

    // Ensure 2026 is seeded if missing
    if (!parsed.trips[DEFAULT_YEAR]) {
      parsed.trips[DEFAULT_YEAR] = createSeededTrip();
    }

    // Hydrate latest round metadata (course ratings, slope, yards, scorecard links etc.)
    // This ensures new fields appear even if you have existing data in localStorage
    Object.keys(parsed.trips).forEach((year) => {
      const trip = parsed.trips[year];
      if (trip && trip.rounds && trip.rounds.length > 0) {
        trip.rounds = [...INITIAL_ROUNDS_2026];
      }
    });

    return parsed;
  } catch (e) {
    console.warn("Failed to load golf data, resetting", e);
    return getDefaultData();
  }
}

export function saveAppData(data: AppData): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save golf data", e);
  }
}

export function exportData(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `golf-trip-backup-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importData(jsonString: string): AppData {
  const parsed = JSON.parse(jsonString) as AppData;
  if (!parsed.schemaVersion || typeof parsed.trips !== "object") {
    throw new Error("Invalid backup file");
  }
  // Merge players if needed, but for simplicity replace whole
  return parsed;
}

export function getDefaultData(): AppData {
  return {
    schemaVersion: 1,
    players: [],
    trips: {
      [DEFAULT_YEAR]: createSeededTrip(),
    },
    currentYear: DEFAULT_YEAR,
  };
}

export function createSeededTrip(): TripData {
  const roundIds = INITIAL_ROUNDS_2026.map((r) => r.id);
  return {
    rounds: [...INITIAL_ROUNDS_2026],
    teams: Object.fromEntries(roundIds.map((id) => [id, []])),
    teamScores: Object.fromEntries(roundIds.map((id) => [id, []])),
    ctps: Object.fromEntries(roundIds.map((id) => [id, []])),
    playerScores: Object.fromEntries(roundIds.map((id) => [id, {}])),
    roundWinners: Object.fromEntries(roundIds.map((id) => [id, null])),
  };
}

export function createNewYearData(existingPlayers: any[], seedRounds = true): TripData {
  const base = createSeededTrip();
  // For future years we could leave rounds empty or seed. Seed for convenience.
  return seedRounds ? base : {
    rounds: [],
    teams: {},
    teamScores: {},
    ctps: {},
    playerScores: {},
    roundWinners: {},
  };
}
