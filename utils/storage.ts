import type { Tournament } from "@/types/tournament"

const STORAGE_KEY = "padel-tournament"
const HISTORY_KEY = "padel-tournament-history"

export interface TournamentHistory {
  id: string
  mode: string
  playerCount: number
  completedAt: string
  winner?: string
}

// Save tournament to localStorage
export function saveTournament(tournament: Tournament): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tournament))
  } catch (error) {
    console.error("Error saving tournament:", error)
  }
}

// Load tournament from localStorage
export function loadTournament(): Tournament | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return JSON.parse(saved) as Tournament
    }
  } catch (error) {
    console.error("Error loading tournament:", error)
  }
  return null
}

// Clear current tournament
export function clearCurrentTournament(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error("Error clearing tournament:", error)
  }
}

// Save completed tournament to history
export function saveTournamentToHistory(tournament: Tournament): void {
  if (!tournament.completed) return

  try {
    const history = getTournamentHistory()
    const winner = getTopPlayer(tournament)

    const historyEntry: TournamentHistory = {
      id: tournament.id,
      mode: tournament.mode,
      playerCount: tournament.players.length,
      completedAt: new Date().toISOString(),
      winner: winner?.name,
    }

    const updatedHistory = [historyEntry, ...history.slice(0, 9)] // Keep last 10 tournaments
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory))
  } catch (error) {
    console.error("Error saving tournament to history:", error)
  }
}

// Get tournament history
export function getTournamentHistory(): TournamentHistory[] {
  try {
    const saved = localStorage.getItem(HISTORY_KEY)
    if (saved) {
      return JSON.parse(saved) as TournamentHistory[]
    }
  } catch (error) {
    console.error("Error loading tournament history:", error)
  }
  return []
}

export function clearTournamentHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY)
  } catch (error) {
    console.error("Error clearing tournament history:", error)
  }
}

// Get top player from tournament
function getTopPlayer(tournament: Tournament) {
  return [...tournament.players].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    if (b.wins !== a.wins) return b.wins - a.wins

    const aRatio = a.wins + a.losses > 0 ? a.wins / (a.wins + a.losses) : 0
    const bRatio = b.wins + b.losses > 0 ? b.wins / (b.wins + b.losses) : 0
    return bRatio - aRatio
  })[0]
}

// Check if there's an active tournament
export function hasActiveTournament(): boolean {
  const tournament = loadTournament()
  return tournament !== null && !tournament.completed
}

// Auto-save functionality
export function enableAutoSave(tournament: Tournament): void {
  // Save every time tournament data changes
  saveTournament(tournament)

  // If tournament is completed, save to history
  if (tournament.completed) {
    saveTournamentToHistory(tournament)
  }
}

// Backup and restore functionality
export function exportTournamentData(): string {
  const tournament = loadTournament()
  const history = getTournamentHistory()

  return JSON.stringify(
    {
      currentTournament: tournament,
      history: history,
      exportedAt: new Date().toISOString(),
    },
    null,
    2,
  )
}

export function importTournamentData(data: string): boolean {
  try {
    const parsed = JSON.parse(data)

    if (parsed.currentTournament) {
      saveTournament(parsed.currentTournament)
    }

    if (parsed.history && Array.isArray(parsed.history)) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(parsed.history))
    }

    return true
  } catch (error) {
    console.error("Error importing tournament data:", error)
    return false
  }
}
