"use client";

import { useState, useEffect, useCallback } from "react";
import { AppData, Player, Team, TeamScore, CTPEntry, TripData } from "@/lib/types";
import {
  loadAppData,
  saveAppData,
  exportData,
  importData,
  getDefaultData,
  createNewYearData,
  createSeededTrip,
} from "@/lib/storage";
import { DEFAULT_YEAR } from "@/lib/constants";
import { getTeamTotal } from "@/lib/calculations";

const MAX_PLAYERS_PER_TEAM = 4;

export function useGolfData() {
  const [data, setData] = useState<AppData>(getDefaultData);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const loaded = loadAppData();
    setData(loaded);
    setIsLoaded(true);
  }, []);

  // Auto-save whenever data changes
  useEffect(() => {
    if (isLoaded) {
      saveAppData(data);
    }
  }, [data, isLoaded]);

  const currentYear = data.currentYear;
  const currentTrip: TripData = data.trips[currentYear] || createSeededTrip();

  const updateData = useCallback((updater: (prev: AppData) => AppData) => {
    setData((prev) => {
      const next = updater(prev);
      return next;
    });
  }, []);

  // === Players (global) ===
  const addPlayer = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    updateData((prev) => ({
      ...prev,
      players: [
        ...prev.players,
        { id: `p_${Date.now().toString(36)}`, name: trimmed },
      ],
    }));
  }, [updateData]);

  const updatePlayer = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    updateData((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === id ? { ...p, name: trimmed } : p
      ),
    }));
  }, [updateData]);

  const deletePlayer = useCallback((id: string) => {
    updateData((prev) => {
      const newPlayers = prev.players.filter((p) => p.id !== id);

      // Also remove from all teams in current + all trips (simple cleanup)
      const newTrips = { ...prev.trips };
      Object.keys(newTrips).forEach((year) => {
        const trip = { ...newTrips[year] };
        const newTeams: Record<string, Team[]> = {};
        Object.keys(trip.teams).forEach((rid) => {
          newTeams[rid] = (trip.teams[rid] || []).map((team) => ({
            ...team,
            playerIds: team.playerIds.filter((pid) => pid !== id),
          }));
        });
        trip.teams = newTeams;
        newTrips[year] = trip;
      });

      return {
        ...prev,
        players: newPlayers,
        trips: newTrips,
      };
    });
  }, [updateData]);

  // === Year handling ===
  const setCurrentYear = useCallback((year: string) => {
    updateData((prev) => {
      if (!prev.trips[year]) {
        prev.trips[year] = createNewYearData(prev.players);
      }
      return { ...prev, currentYear: year };
    });
  }, [updateData]);

  const createNewYear = useCallback(() => {
    const nextYear = String(parseInt(currentYear) + 1);
    updateData((prev) => {
      if (!prev.trips[nextYear]) {
        prev.trips[nextYear] = createNewYearData(prev.players, true);
      }
      return { ...prev, currentYear: nextYear };
    });
  }, [currentYear, updateData]);

  // === Per-round mutators ===
  const getTrip = useCallback((): TripData => {
    return data.trips[currentYear] || createSeededTrip();
  }, [data, currentYear]);

  const setTeamsForRound = useCallback((roundId: string, teams: Team[]) => {
    updateData((prev) => {
      const trip = { ...(prev.trips[currentYear] || createSeededTrip()) };
      // Enforce max 4
      const sanitized = teams.map((t) => ({
        ...t,
        playerIds: t.playerIds.slice(0, MAX_PLAYERS_PER_TEAM),
      }));
      trip.teams = { ...trip.teams, [roundId]: sanitized };

      // Clean up scores and winner for any deleted teams
      const teamIds = new Set(sanitized.map((t) => t.id));
      if (trip.teamScores[roundId]) {
        trip.teamScores[roundId] = trip.teamScores[roundId].filter((s) => teamIds.has(s.teamId));
      }
      if (trip.roundWinners[roundId] && !teamIds.has(trip.roundWinners[roundId])) {
        trip.roundWinners[roundId] = null;
      }

      return {
        ...prev,
        trips: { ...prev.trips, [currentYear]: trip },
      };
    });
  }, [currentYear, updateData]);

  const setTeamScore = useCallback((
    roundId: string,
    teamId: string,
    front9: number,
    back9: number
  ) => {
    updateData((prev) => {
      const trip = { ...(prev.trips[currentYear] || createSeededTrip()) };
      const scores = [...(trip.teamScores[roundId] || [])];
      const idx = scores.findIndex((s) => s.teamId === teamId);

      const newScore: TeamScore = { teamId, front9: Math.max(0, Math.floor(front9) || 0), back9: Math.max(0, Math.floor(back9) || 0) };

      if (idx >= 0) scores[idx] = newScore;
      else scores.push(newScore);

      trip.teamScores = { ...trip.teamScores, [roundId]: scores };

      // Always auto-set winning team to the one with the lowest total score
      const teams = trip.teams[roundId] || [];
      const totals = teams.map((t) => {
        const sc = scores.find((s) => s.teamId === t.id);
        return { teamId: t.id, total: sc ? getTeamTotal(sc) : Infinity };
      }).filter((t) => isFinite(t.total));

      if (totals.length > 0) {
        const min = Math.min(...totals.map((t) => t.total));
        const winners = totals.filter((t) => t.total === min);
        if (winners.length === 1) {
          trip.roundWinners = { ...trip.roundWinners, [roundId]: winners[0].teamId };
        }
        // If tie, do not overwrite (keep current/manual override)
      }

      return { ...prev, trips: { ...prev.trips, [currentYear]: trip } };
    });
  }, [currentYear, updateData]);

  const setPlayerScore = useCallback((roundId: string, playerId: string, total: number) => {
    updateData((prev) => {
      const trip = { ...(prev.trips[currentYear] || createSeededTrip()) };
      const scoresForRound = { ...(trip.playerScores[roundId] || {}) };
      scoresForRound[playerId] = Math.max(0, Math.floor(total) || 0);
      trip.playerScores = { ...trip.playerScores, [roundId]: scoresForRound };
      return { ...prev, trips: { ...prev.trips, [currentYear]: trip } };
    });
  }, [currentYear, updateData]);

  const setCTP = useCallback((
    roundId: string,
    hole: number,
    playerId: string | null,
    par: 3 | 4 | 5
  ) => {
    updateData((prev) => {
      const trip = { ...(prev.trips[currentYear] || createSeededTrip()) };
      let ctps = [...(trip.ctps[roundId] || [])];

      // Find existing for this hole or create new
      const existingIdx = ctps.findIndex((c) => c.hole === hole);
      const entry: CTPEntry = {
        id: `ctp_${roundId}_${hole}_${Date.now()}`,
        hole,
        playerId,
        par,
      };

      if (existingIdx >= 0) {
        ctps[existingIdx] = entry;
      } else {
        ctps.push(entry);
      }

      trip.ctps = { ...trip.ctps, [roundId]: ctps };
      return { ...prev, trips: { ...prev.trips, [currentYear]: trip } };
    });
  }, [currentYear, updateData]);

  const setRoundWinner = useCallback((roundId: string, teamId: string | null) => {
    updateData((prev) => {
      const trip = { ...(prev.trips[currentYear] || createSeededTrip()) };
      trip.roundWinners = { ...trip.roundWinners, [roundId]: teamId };
      return { ...prev, trips: { ...prev.trips, [currentYear]: trip } };
    });
  }, [currentYear, updateData]);

  // === Data ops ===
  const exportAll = useCallback(() => {
    exportData(data);
  }, [data]);

  const importAll = useCallback((json: string) => {
    try {
      const newData = importData(json);
      setData(newData);
      return true;
    } catch (e) {
      alert("Import failed: " + (e as Error).message);
      return false;
    }
  }, []);

  const resetCurrentYear = useCallback(() => {
    if (!confirm("Reset all data for the current year? This cannot be undone.")) return;

    updateData((prev) => {
      const fresh = createSeededTrip();
      return {
        ...prev,
        trips: { ...prev.trips, [currentYear]: fresh },
      };
    });
  }, [currentYear, updateData]);

  const randomizeTestData = useCallback(() => {
    if (!confirm('Randomize teams, scores (30-45 per 9), and CTPs for testing? This will overwrite current year data.')) return;

    updateData((prev) => {
      const trip = { ...(prev.trips[currentYear] || createSeededTrip()) };
      const allPlayers = prev.players;
      if (allPlayers.length === 0) {
        alert('Add some players first for randomization.');
        return prev;
      }

      trip.rounds.forEach((round) => {
        const roundId = round.id;

        // Random teams: shuffle and groups of 4
        const shuffled = [...allPlayers].sort(() => Math.random() - 0.5);
        const newTeams: Team[] = [];
        for (let i = 0; i < shuffled.length; i += 4) {
          const pids = shuffled.slice(i, i + 4).map(p => p.id);
          if (pids.length > 0) {
            newTeams.push({ id: `t_${roundId}_${i}`, playerIds: pids });
          }
        }
        trip.teams[roundId] = newTeams;

        // Team scores 30-45 front/back
        const newScores: TeamScore[] = newTeams.map((team) => ({
          teamId: team.id,
          front9: Math.floor(Math.random() * 16) + 30,
          back9: Math.floor(Math.random() * 16) + 30,
        }));
        trip.teamScores[roundId] = newScores;

        // Auto winner to lowest total
        const totals = newScores.map(s => ({
          teamId: s.teamId,
          total: s.front9 + s.back9
        }));
        if (totals.length > 0) {
          const min = Math.min(...totals.map(t => t.total));
          const lowest = totals.filter(t => t.total === min);
          trip.roundWinners[roundId] = lowest.length === 1 ? lowest[0].teamId : null;
        }

        // Random CTPs: 60% chance claimed by random participant
        const roundPars = round.pars || Array(18).fill(4);
        const participants = Array.from(new Set(newTeams.flatMap(t => t.playerIds)));
        const newCtps: CTPEntry[] = [];
        for (let h = 0; h < 18; h++) {
          const par = (roundPars[h] === 3 || roundPars[h] === 4 || roundPars[h] === 5 ? roundPars[h] : 4) as 3 | 4 | 5;
          const hole = h + 1;
          if (participants.length > 0 && Math.random() < 0.6) {
            const pid = participants[Math.floor(Math.random() * participants.length)];
            newCtps.push({
              id: `ctp_${roundId}_${hole}`,
              hole,
              playerId: pid,
              par,
            });
          } else {
            newCtps.push({
              id: `ctp_${roundId}_${hole}`,
              hole,
              playerId: null,
              par,
            });
          }
        }
        trip.ctps[roundId] = newCtps;
      });

      return {
        ...prev,
        trips: { ...prev.trips, [currentYear]: trip },
      };
    });
  }, [currentYear, updateData]);

  return {
    data,
    currentYear,
    setCurrentYear,
    createNewYear,
    addPlayer,
    updatePlayer,
    deletePlayer,
    setTeamsForRound,
    setTeamScore,
    setCTP,
    setRoundWinner,
    exportData: exportAll,
    importData: importAll,
    resetCurrentYear,
    randomizeTestData,
    // helpers
    getCurrentTrip: getTrip,
  };
}
