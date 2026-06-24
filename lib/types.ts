export interface Player {
  id: string;
  name: string;
}

export interface Round {
  id: string;
  date: string;
  course: string;
  firstTee: string;
  scorecardUrl?: string;
  whiteYards?: number;
  courseRating?: number;
  slopeRating?: number;
  pars?: number[]; // 18 holes pars, for auto CTP
  resortName?: string;
}

export interface Team {
  id: string;
  playerIds: string[]; // exactly 4 enforced in UI/hook
}

export interface TeamScore {
  teamId: string;
  front9: number;
  back9: number;
}

export interface CTPEntry {
  id: string;
  hole: number; // 1-18
  playerId: string | null;
  par: 3 | 4 | 5;
}

export interface TripData {
  rounds: Round[];
  teams: Record<string, Team[]>;
  teamScores: Record<string, TeamScore[]>;
  ctps: Record<string, CTPEntry[]>;
  playerScores: Record<string, Record<string, number>>; // roundId -> playerId -> total
  roundWinners: Record<string, string | null>; // roundId -> winningTeamId (auto-set to lowest or manual override)
}

export interface AppData {
  schemaVersion: 1;
  players: Player[];
  trips: Record<string, TripData>;
  currentYear: string;
}

// Computed / display types
export interface LeaderboardEntry {
  player: Player;
  totalStrokes: number;
  roundsWon: number;
  ctpEarnings: number;
  roundWinBonus: number;
  unclaimedShare: number;
  placementPayout: number;
  totalMoney: number;
  place: number;
  strokePlace: string;
  par3sWon: number;
  par4sWon: number;
  par5sWon: number;
}

export interface TeamStanding {
  teamId: string;
  playerNames: string[];
  front9: number;
  back9: number;
  total: number;
  isWinner: boolean;
}

export interface PlayerMoneyDetail {
  player: Player;
  totalStrokes: number;
  strokePlace: string;
  placementPayout: number;
  roundWins: Array<{
    roundId: string;
    course: string;
    resortName?: string;
    teamTotal: number;
    bonus: number;
  }>;
  ctps: Array<{
    roundId: string;
    course: string;
    resortName?: string;
    hole: number;
    par: number;
    payout: number;
  }>;
  unclaimedShare: number;
  ctpEarnings: number;
  roundWinBonus: number;
  totalMoney: number;
}

export interface DayLeader {
  label: string;
  date: string;
  leader: string;
  strokes: number;
  tied: boolean;
}

export interface WeekendTeamExtreme {
  score: number;
  members: string[];
  course: string;
  roundId: string;
  date: string;
}
