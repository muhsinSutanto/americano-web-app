import type { Player, Match, GameMode } from "@/types/tournament"

// Shuffle array utility
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// Calculate maximum possible rounds for Americano mode
export function calculateMaxAmericanoRounds(playerCount: number): number {
  // Each player needs to play against every other player
  // With n players, each player plays (n-1) games
  return playerCount - 1
}

// Generate all possible team combinations for Americano
function generateAllTeamCombinations(players: Player[]): [string, string][] {
  const teams: [string, string][] = []
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      teams.push([players[i].id, players[j].id])
    }
  }
  return teams
}

// Check if two teams share any players
function teamsSharePlayer(team1: [string, string], team2: [string, string]): boolean {
  return team1.some((player) => team2.includes(player))
}

// Generate matches for Americano mode
export function generateAmericanoMatches(players: Player[], courts: number, totalRounds?: number): Match[] {
  const matches: Match[] = []
  const playerCount = players.length
  const maxRounds = calculateMaxAmericanoRounds(playerCount)
  const roundsToGenerate = totalRounds || maxRounds

  // Track how many times each player has played
  const playerGameCount = new Map<string, number>()
  players.forEach((player) => playerGameCount.set(player.id, 0))

  // Track which pairs have played together as teammates
  const teammateHistory = new Set<string>()
  // Track which pairs have played against each other
  const opponentHistory = new Set<string>()

  let matchId = 0

  for (let round = 1; round <= roundsToGenerate; round++) {
    const roundMatches: Match[] = []
    const availablePlayers = [...players]
    const waitingPlayers: string[] = []

    // Try to create matches for this round
    for (let court = 1; court <= courts && availablePlayers.length >= 4; court++) {
      // Find the best combination of 4 players for this match
      const bestCombination = findBestPlayerCombination(
        availablePlayers,
        teammateHistory,
        opponentHistory,
        playerGameCount,
      )

      if (bestCombination) {
        const [team1, team2] = bestCombination

        // Remove selected players from available pool
        const selectedPlayerIds = [...team1, ...team2]
        selectedPlayerIds.forEach((playerId) => {
          const index = availablePlayers.findIndex((p) => p.id === playerId)
          if (index > -1) availablePlayers.splice(index, 1)
        })

        // Update histories
        updateHistories(team1, team2, teammateHistory, opponentHistory)

        // Update player game counts
        selectedPlayerIds.forEach((playerId) => {
          playerGameCount.set(playerId, (playerGameCount.get(playerId) || 0) + 1)
        })

        const match: Match = {
          id: `match-${matchId++}`,
          court,
          round,
          team1,
          team2,
          score1: 0,
          score2: 0,
          completed: false,
        }

        roundMatches.push(match)
      }
    }

    if (availablePlayers.length > 0) {
      waitingPlayers.push(...availablePlayers.map((p) => p.id))
      // Add waiting players to the first match of the round for display
      if (roundMatches.length > 0) {
        roundMatches[0].waitingPlayers = waitingPlayers
      }
    }

    matches.push(...roundMatches)
  }

  return matches
}

function findBestPlayerCombination(
  availablePlayers: Player[],
  teammateHistory: Set<string>,
  opponentHistory: Set<string>,
  playerGameCount: Map<string, number>,
): [[string, string], [string, string]] | null {
  const players = availablePlayers.slice(0, Math.min(8, availablePlayers.length)) // Limit search space

  let bestScore = -1
  let bestCombination: [[string, string], [string, string]] | null = null

  // Try different combinations
  for (let i = 0; i < players.length - 3; i++) {
    for (let j = i + 1; j < players.length - 2; j++) {
      for (let k = j + 1; k < players.length - 1; k++) {
        for (let l = k + 1; l < players.length; l++) {
          const fourPlayers = [players[i], players[j], players[k], players[l]]

          // Try both team arrangements
          const arrangements = [
            [
              [fourPlayers[0].id, fourPlayers[1].id],
              [fourPlayers[2].id, fourPlayers[3].id],
            ],
            [
              [fourPlayers[0].id, fourPlayers[2].id],
              [fourPlayers[1].id, fourPlayers[3].id],
            ],
            [
              [fourPlayers[0].id, fourPlayers[3].id],
              [fourPlayers[1].id, fourPlayers[2].id],
            ],
          ] as [[string, string], [string, string]][]

          for (const [team1, team2] of arrangements) {
            const score = scoreCombination(team1, team2, teammateHistory, opponentHistory, playerGameCount)
            if (score > bestScore) {
              bestScore = score
              bestCombination = [team1, team2]
            }
          }
        }
      }
    }
  }

  return bestCombination
}

function scoreCombination(
  team1: [string, string],
  team2: [string, string],
  teammateHistory: Set<string>,
  opponentHistory: Set<string>,
  playerGameCount: Map<string, number>,
): number {
  let score = 0

  // Prefer new teammate combinations
  const team1Key = [team1[0], team1[1]].sort().join("-")
  const team2Key = [team2[0], team2[1]].sort().join("-")

  if (!teammateHistory.has(team1Key)) score += 10
  if (!teammateHistory.has(team2Key)) score += 10

  // Prefer new opponent matchups
  const opponentKeys = [
    [team1[0], team2[0]].sort().join("-"),
    [team1[0], team2[1]].sort().join("-"),
    [team1[1], team2[0]].sort().join("-"),
    [team1[1], team2[1]].sort().join("-"),
  ]

  opponentKeys.forEach((key) => {
    if (!opponentHistory.has(key)) score += 5
  })

  // Balance game counts
  const allPlayers = [...team1, ...team2]
  const gameCounts = allPlayers.map((id) => playerGameCount.get(id) || 0)
  const maxGames = Math.max(...gameCounts)
  const minGames = Math.min(...gameCounts)
  score -= (maxGames - minGames) * 2 // Penalty for imbalanced play

  return score
}

function updateHistories(
  team1: [string, string],
  team2: [string, string],
  teammateHistory: Set<string>,
  opponentHistory: Set<string>,
): void {
  // Update teammate history
  const team1Key = [team1[0], team1[1]].sort().join("-")
  const team2Key = [team2[0], team2[1]].sort().join("-")
  teammateHistory.add(team1Key)
  teammateHistory.add(team2Key)

  // Update opponent history
  const opponentKeys = [
    [team1[0], team2[0]].sort().join("-"),
    [team1[0], team2[1]].sort().join("-"),
    [team1[1], team2[0]].sort().join("-"),
    [team1[1], team2[1]].sort().join("-"),
  ]

  opponentKeys.forEach((key) => opponentHistory.add(key))
}

// Generate matches for Mexicano mode
export function generateMexicanoMatches(players: Player[], courts: number, totalRounds?: number): Match[] {
  const matches: Match[] = []
  const shuffledPlayers = shuffleArray(players)

  let matchId = 0

  const roundsToGenerate = totalRounds || Math.ceil((players.length * (players.length - 1)) / (4 * courts))

  for (let currentRound = 1; currentRound <= roundsToGenerate; currentRound++) {
    const roundMatches: Match[] = []
    const availablePlayers = [...shuffledPlayers]
    const waitingPlayers: string[] = []

    // Generate matches for this round
    for (let court = 1; court <= courts && availablePlayers.length >= 4; court++) {
      // Take 4 players for this match
      const matchPlayers = availablePlayers.splice(0, 4)

      // Randomly assign teams
      const team1: [string, string] = [matchPlayers[0].id, matchPlayers[1].id]
      const team2: [string, string] = [matchPlayers[2].id, matchPlayers[3].id]

      const match: Match = {
        id: `match-${matchId++}`,
        court,
        round: currentRound,
        team1,
        team2,
        score1: 0,
        score2: 0,
        completed: false,
      }

      roundMatches.push(match)
    }

    if (availablePlayers.length > 0) {
      waitingPlayers.push(...availablePlayers.map((p) => p.id))
      // Add waiting players to the first match of the round for display
      if (roundMatches.length > 0) {
        roundMatches[0].waitingPlayers = waitingPlayers
      }
    }

    matches.push(...roundMatches)

    // Shuffle players for next round to ensure different combinations
    shuffledPlayers.sort(() => Math.random() - 0.5)
  }

  return matches
}

export function generateMatches(players: Player[], mode: GameMode, courts: number, totalRounds?: number): Match[] {
  if (players.length < 4) {
    throw new Error("Minimal 4 pemain diperlukan")
  }

  switch (mode) {
    case "americano":
      return generateAmericanoMatches(players, courts, totalRounds)
    case "mexicano":
      return generateMexicanoMatches(players, courts, totalRounds)
    default:
      throw new Error("Mode permainan tidak valid")
  }
}

// Get current round matches
export function getCurrentRoundMatches(matches: Match[], round: number): Match[] {
  return matches.filter((match) => match.round === round)
}

// Get next available matches (incomplete matches from current or next rounds)
export function getNextMatches(matches: Match[], courts: number): Match[] {
  const incompleteMatches = matches.filter((match) => !match.completed)
  return incompleteMatches.slice(0, courts)
}

// Check if all matches in a round are completed
export function isRoundCompleted(matches: Match[], round: number): boolean {
  const roundMatches = getCurrentRoundMatches(matches, round)
  return roundMatches.length > 0 && roundMatches.every((match) => match.completed)
}

// Get the current active round
export function getCurrentRound(matches: Match[]): number {
  const incompleteMatches = matches.filter((match) => !match.completed)
  if (incompleteMatches.length === 0) {
    return Math.max(...matches.map((match) => match.round), 0)
  }
  return Math.min(...incompleteMatches.map((match) => match.round))
}
