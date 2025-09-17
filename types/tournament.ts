export type GameMode = "americano";
export type RoundMode = "full" | "custom";

export interface Player {
  id: string;
  name: string;
  wins: number;
  losses: number;
  points: number;
  gamesPlayed: number;
}

export interface Match {
  id: string;
  court: number;
  round: number;
  team1: [string, string]; // player IDs
  team2: [string, string]; // player IDs
  score1: number;
  score2: number;
  completed: boolean;
  winner?: 1 | 2;
  waitingPlayers?: string[]; // player IDs who are waiting this round
}

export interface Tournament {
  id: string;
  name: string;
  mode: GameMode;
  roundMode: RoundMode;
  players: Player[];
  matches: Match[];
  courts: number;
  targetScore: number;
  totalRounds: number;
  maxRounds: number;
  currentRound: number;
  completed: boolean;
  createdAt: string;
}

export interface TournamentConfig {
  name: string;
  mode: GameMode;
  roundMode: RoundMode;
  playerNames: string[];
  courts: number;
  targetScore: number;
  totalRounds?: number;
}
