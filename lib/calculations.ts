import {
  Player,
  Team,
  TeamScore,
  CTPEntry,
  TripData,
  LeaderboardEntry,
  TeamStanding,
  PlayerMoneyDetail,
  DayLeader,
  WeekendTeamExtreme,
} from "./types";
import { PLACEMENT_PAYOUTS, getPayoutForPar } from "./constants";

export function getTeamTotal(score: TeamScore): number {
  return (score.front9 || 0) + (score.back9 || 0);
}

export function getRoundWinner(
  roundId: string,
  trip: TripData
): string | null {
  // Manual override takes full precedence
  const override = trip.roundWinners?.[roundId];
  if (override) return override;

  const teams = trip.teams[roundId] || [];
  const scores = trip.teamScores[roundId] || [];

  if (teams.length === 0) return null;

  const totals = teams.map((team) => {
    const sc = scores.find((s) => s.teamId === team.id);
    return {
      teamId: team.id,
      total: sc ? getTeamTotal(sc) : Infinity,
    };
  });

  const minTotal = Math.min(...totals.map((t) => t.total));
  if (!isFinite(minTotal)) return null;

  const winners = totals.filter((t) => t.total === minTotal);

  if (winners.length === 1) {
    return winners[0].teamId;
  }

  // Tie → no computed winner (use stored/override if any)
  return null;
}



// Get CTP earnings per player (only claimed)
export function getPlayerCTPEarnings(playerId: string, trip: TripData): number {
  let total = 0;
  for (const roundId of Object.keys(trip.ctps || {})) {
    const ctps = trip.ctps[roundId] || [];
    for (const c of ctps) {
      if (c.playerId === playerId) {
        total += getPayoutForPar(c.par);
      }
    }
  }
  return total;
}

// Compute how many rounds a player won (based on resolved winner)
export function getPlayerRoundsWon(playerId: string, trip: TripData): number {
  let count = 0;
  for (const roundId of Object.keys(trip.roundWinners || {})) {
    const winnerTeamId = trip.roundWinners[roundId];
    if (!winnerTeamId) continue;
    const team = (trip.teams[roundId] || []).find((t) => t.id === winnerTeamId);
    if (team?.playerIds.includes(playerId)) count++;
  }
  return count;
}

// Get total strokes for player (derived from the team score of each round's team the player was on)
export function getPlayerTotalStrokes(playerId: string, trip: TripData): number {
  let sum = 0;
  for (const roundId of Object.keys(trip.teams || {})) {
    const teamsInRound = trip.teams[roundId] || [];
    const playerTeam = teamsInRound.find((t) => t.playerIds.includes(playerId));
    if (playerTeam) {
      const scores = trip.teamScores[roundId] || [];
      const teamScore = scores.find((s) => s.teamId === playerTeam.id);
      if (teamScore) {
        sum += getTeamTotal(teamScore);
      }
    }
  }
  return sum;
}

// Placement calculation with proper tie handling (average payouts)
export function computePlacementPayouts(
  players: Player[],
  trip: TripData
): Map<string, number> {
  const results = new Map<string, number>();

  // Only players who have entered at least one positive player score
  const scoredPlayers = players.filter(
    (p) => getPlayerTotalStrokes(p.id, trip) > 0
  );

  if (scoredPlayers.length === 0) return results;

  // Sort ascending strokes (lowest = best)
  const ranked = [...scoredPlayers].sort(
    (a, b) =>
      getPlayerTotalStrokes(a.id, trip) - getPlayerTotalStrokes(b.id, trip)
  );

  let i = 0;
  while (i < ranked.length) {
    const currentStrokes = getPlayerTotalStrokes(ranked[i].id, trip);
    // Find all with same strokes
    let j = i;
    while (
      j < ranked.length &&
      getPlayerTotalStrokes(ranked[j].id, trip) === currentStrokes
    ) {
      j++;
    }

    const tieCount = j - i;
    const startPos = i; // 0-based
    const endPos = i + tieCount - 1;

    let payoutSum = 0;
    for (let k = startPos; k <= endPos && k < PLACEMENT_PAYOUTS.length; k++) {
      payoutSum += PLACEMENT_PAYOUTS[k] ?? PLACEMENT_PAYOUTS[PLACEMENT_PAYOUTS.length - 1] ?? 0;
    }

    const share = Math.round(payoutSum / tieCount);

    for (let k = i; k < j; k++) {
      results.set(ranked[k].id, share);
    }

    i = j;
  }

  return results;
}

// Main leaderboard computation (sorted by totalStrokes asc)
export function computeIndividualLeaderboard(
  trip: TripData,
  players: Player[]
): LeaderboardEntry[] {
  const placementMap = computePlacementPayouts(players, trip);

  // Precompute unclaimed share per winning team member per round.
  // Use whole dollars only (Math.round). It's okay if the sum over the team is slightly over or under the pot.
  const unclaimedShareByPlayer: Record<string, number> = {};
  Object.keys(trip.roundWinners || {}).forEach((roundId) => {
    const winnerTeamId = trip.roundWinners[roundId];
    if (!winnerTeamId) return;
    const team = (trip.teams[roundId] || []).find((t) => t.id === winnerTeamId);
    if (!team) return;
    const ctps = trip.ctps[roundId] || [];
    const claimedHoles = new Set(ctps.filter((c) => c.playerId).map((c) => c.hole));
    const roundPars = trip.rounds.find((r) => r.id === roundId)?.pars || Array(18).fill(4);
    let unclaimed = 0;
    for (let h = 1; h <= 18; h++) {
      if (!claimedHoles.has(h)) {
        const p = roundPars[h - 1];
        unclaimed += getPayoutForPar((p === 3 || p === 4 || p === 5) ? p : 4);
      }
    }
    if (unclaimed === 0) return;
    const members = team.playerIds;
    const num = members.length;
    const share = Math.round(unclaimed / num);
    members.forEach((pid) => {
      if (!unclaimedShareByPlayer[pid]) unclaimedShareByPlayer[pid] = 0;
      unclaimedShareByPlayer[pid] += share;
    });
  });

  const entries: LeaderboardEntry[] = players.map((player) => {
    const totalStrokes = getPlayerTotalStrokes(player.id, trip);
    const roundsWon = getPlayerRoundsWon(player.id, trip);
    const ctpEarnings = getPlayerCTPEarnings(player.id, trip);

    // Round win bonus
    const roundWinBonus = roundsWon * 10;

    // Unclaimed shares from precomputed exact distribution (ensures per-round pots sum exactly to the unclaimed amount across team members)
    const unclaimedShare = unclaimedShareByPlayer[player.id] || 0;

    const placementPayout = placementMap.get(player.id) ?? 0;

    const totalMoney =
      placementPayout + roundWinBonus + ctpEarnings + unclaimedShare;

    // Count CTPs by par
    let par3sWon = 0;
    let par4sWon = 0;
    let par5sWon = 0;
    Object.keys(trip.ctps || {}).forEach((roundId) => {
      (trip.ctps[roundId] || []).forEach((c) => {
        if (c.playerId === player.id) {
          if (c.par === 3) par3sWon++;
          else if (c.par === 4) par4sWon++;
          else if (c.par === 5) par5sWon++;
        }
      });
    });

    return {
      player,
      totalStrokes,
      roundsWon,
      ctpEarnings,
      roundWinBonus,
      unclaimedShare,
      placementPayout,
      totalMoney,
      place: 0, // assigned after sort
      strokePlace: '',
      par3sWon,
      par4sWon,
      par5sWon,
    };
  });

  // Sort by strokes asc (lowest first). Ties broken by totalMoney desc
  entries.sort((a, b) => {
    if (a.totalStrokes !== b.totalStrokes) return a.totalStrokes - b.totalStrokes;
    return b.totalMoney - a.totalMoney;
  });

  // Compute places with ties (e.g. 1, T2, T2, 4)
  let i = 0;
  while (i < entries.length) {
    const currentStrokes = entries[i].totalStrokes;
    let j = i;
    while (j < entries.length && entries[j].totalStrokes === currentStrokes) {
      j++;
    }
    const tieCount = j - i;
    const placeStr = tieCount > 1 ? `T${i + 1}` : `${i + 1}`;
    for (let k = i; k < j; k++) {
      entries[k].strokePlace = placeStr;
      entries[k].place = i + 1;
    }
    i = j;
  }

  return entries;
}

export function computeTeamStandings(
  roundId: string,
  trip: TripData,
  players: Player[]
): TeamStanding[] {
  const teams = trip.teams[roundId] || [];
  const scores = trip.teamScores[roundId] || [];
  const winnerId = getRoundWinner(roundId, trip);

  return teams.map((team) => {
    const sc = scores.find((s) => s.teamId === team.id);
    const front9 = sc?.front9 ?? 0;
    const back9 = sc?.back9 ?? 0;

    const playerNames = team.playerIds
      .map((pid) => players.find((p) => p.id === pid)?.name || "Unknown")
      .slice(0, 4);

    return {
      teamId: team.id,
      playerNames,
      front9,
      back9,
      total: front9 + back9,
      isWinner: team.id === winnerId,
    };
  }).sort((a, b) => a.total - b.total);
}

// Helper for display in CTP
export function getRoundParticipants(roundId: string, trip: TripData, players: Player[]): Player[] {
  const teams = trip.teams[roundId] || [];
  const ids = new Set<string>();
  teams.forEach((t) => t.playerIds.forEach((id) => ids.add(id)));
  return players.filter((p) => ids.has(p.id));
}

export function getPlayerMoneyDetails(
  playerId: string,
  trip: TripData,
  players: Player[]
): PlayerMoneyDetail | null {
  const player = players.find((p) => p.id === playerId);
  if (!player) return null;

  const totalStrokes = getPlayerTotalStrokes(playerId, trip);
  const leaderboard = computeIndividualLeaderboard(trip, players);
  const entry = leaderboard.find((e) => e.player.id === playerId);
  if (!entry) return null;

  // Rounds won details
  const roundWins: PlayerMoneyDetail['roundWins'] = [];
  Object.keys(trip.roundWinners || {}).forEach((roundId) => {
    const winnerTeamId = trip.roundWinners[roundId];
    if (!winnerTeamId) return;
    const team = (trip.teams[roundId] || []).find((t) => t.id === winnerTeamId);
    if (team && team.playerIds.includes(playerId)) {
      const sc = (trip.teamScores[roundId] || []).find((s) => s.teamId === winnerTeamId);
      const teamTotal = sc ? getTeamTotal(sc) : 0;
      const roundInfo = trip.rounds.find((r) => r.id === roundId);
      roundWins.push({
        roundId,
        course: roundInfo?.course || roundId,
        resortName: roundInfo?.resortName,
        teamTotal,
        bonus: 10,
      });
    }
  });

  // CTPs won
  const ctps: PlayerMoneyDetail['ctps'] = [];
  Object.keys(trip.ctps || {}).forEach((roundId) => {
    const roundCtps = trip.ctps[roundId] || [];
    const roundInfo = trip.rounds.find((r) => r.id === roundId);
    roundCtps.forEach((ctp) => {
      if (ctp.playerId === playerId) {
        ctps.push({
          roundId,
          course: roundInfo?.course || roundId,
          resortName: roundInfo?.resortName,
          hole: ctp.hole,
          par: ctp.par,
          payout: getPayoutForPar(ctp.par),
        });
      }
    });
  });

  return {
    player,
    totalStrokes,
    strokePlace: entry.strokePlace,
    placementPayout: entry.placementPayout,
    roundWins,
    ctps,
    unclaimedShare: entry.unclaimedShare,
    ctpEarnings: entry.ctpEarnings,
    roundWinBonus: entry.roundWinBonus,
    totalMoney: entry.totalMoney,
  };
}

export function getFullCTPPot(trip: TripData): number {
  let pot = 0;
  trip.rounds.forEach((round) => {
    const ps = round.pars || [];
    ps.forEach((p) => {
      const pp = (p === 3 || p === 4 || p === 5) ? p : 4;
      pot += getPayoutForPar(pp);
    });
  });
  return pot;
}

function getDayRoundMap(trip: TripData): { date: string; roundIds: string[] }[] {
  const byDate: Record<string, string[]> = {};
  trip.rounds.forEach((r) => {
    if (!byDate[r.date]) byDate[r.date] = [];
    byDate[r.date].push(r.id);
  });
  return Object.keys(byDate)
    .sort()
    .map((date) => ({ date, roundIds: byDate[date] }));
}

export function getPlayerStrokesForRounds(
  playerId: string,
  roundIds: string[],
  trip: TripData
): number {
  let sum = 0;
  for (const rid of roundIds) {
    const teams = trip.teams[rid] || [];
    const playerTeam = teams.find((t) => t.playerIds.includes(playerId));
    if (playerTeam) {
      const sc = (trip.teamScores[rid] || []).find((s) => s.teamId === playerTeam.id);
      if (sc) {
        sum += getTeamTotal(sc);
      }
    }
  }
  return sum;
}

export function computeDayLeaders(trip: TripData, players: Player[]): DayLeader[] {
  const dayMap = getDayRoundMap(trip).slice(0, 2); // Day 1 and Day 2
  return dayMap.map((d, idx) => {
    const label = `Day ${idx + 1}`;
    const roundIds = d.roundIds;
    const scored = players
      .map((p) => ({
        player: p,
        strokes: getPlayerStrokesForRounds(p.id, roundIds, trip),
      }))
      .filter((x) => x.strokes > 0);

    if (scored.length === 0) {
      return { label, date: d.date, leader: "—", strokes: 0, tied: false };
    }

    const minStrokes = Math.min(...scored.map((s) => s.strokes));
    const leaders = scored.filter((s) => s.strokes === minStrokes);
    const tied = leaders.length > 1;
    const leaderName = tied
      ? leaders.map((l) => l.player.name).join(" / ")
      : leaders[0].player.name;

    return {
      label,
      date: d.date,
      leader: leaderName,
      strokes: minStrokes,
      tied,
    };
  });
}

export function getWeekendTeamExtremes(
  trip: TripData,
  players: Player[]
): { lowest: WeekendTeamExtreme | null; highest: WeekendTeamExtreme | null } {
  let lowest: WeekendTeamExtreme | null = null;
  let highest: WeekendTeamExtreme | null = null;

  trip.rounds.forEach((round) => {
    const teams = trip.teams[round.id] || [];
    const scores = trip.teamScores[round.id] || [];
    teams.forEach((team) => {
      const sc = scores.find((s) => s.teamId === team.id);
      const total = sc ? getTeamTotal(sc) : 0;
      if (!sc || total === 0) return; // only rounds with entered scores

      const members = team.playerIds
        .map((pid) => players.find((p) => p.id === pid)?.name || "Unknown");

      const info: WeekendTeamExtreme = {
        score: total,
        members,
        course: round.course,
        roundId: round.id,
        date: round.date,
      };

      if (lowest === null || total < lowest.score) {
        lowest = info;
      }
      if (highest === null || total > highest.score) {
        highest = info;
      }
    });
  });

  return { lowest, highest };
}
