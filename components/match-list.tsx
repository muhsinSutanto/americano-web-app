"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp } from "lucide-react"
import { MatchCard } from "@/components/match-card"
import { ScoreInput } from "@/components/score-input"
import type { Match, Player } from "@/types/tournament"

interface MatchListProps {
  matches: Match[]
  players: Player[]
  targetScore: number
  title: string
  onUpdateScore: (matchId: string, score1: number, score2: number) => void
  maxHeight?: string
  collapsible?: boolean
  defaultExpanded?: boolean
}

export function MatchList({
  matches,
  players,
  targetScore,
  title,
  onUpdateScore,
  maxHeight,
  collapsible = false,
  defaultExpanded = true,
}: MatchListProps) {
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)

  const handleMatchClick = (match: Match) => {
    setSelectedMatch(match)
  }

  const handleSaveScore = (score1: number, score2: number) => {
    if (selectedMatch) {
      onUpdateScore(selectedMatch.id, score1, score2)
      setSelectedMatch(null)
    }
  }

  const handleCancel = () => {
    setSelectedMatch(null)
  }

  if (matches.length === 0) {
    return null
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {collapsible && (
          <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)} className="h-8 px-2">
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4 mr-1" />
                Sembunyikan
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 mr-1" />
                Lihat ({matches.length})
              </>
            )}
          </Button>
        )}
      </div>

      {(isExpanded || !collapsible) && (
        <div className={`space-y-3 ${maxHeight ? `${maxHeight} overflow-y-auto` : ""}`}>
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} players={players} onMatchClick={handleMatchClick} />
          ))}
        </div>
      )}

      {selectedMatch && (
        <ScoreInput
          match={selectedMatch}
          players={players}
          targetScore={targetScore}
          onSave={handleSaveScore}
          onCancel={handleCancel}
        />
      )}
    </div>
  )
}
