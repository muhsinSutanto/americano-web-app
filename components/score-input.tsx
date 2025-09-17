"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Minus, Plus, Save, X, AlertCircle } from "lucide-react"
import type { Match, Player } from "@/types/tournament"

interface ScoreInputProps {
  match: Match
  players: Player[]
  targetScore: number
  onSave: (score1: number, score2: number) => void
  onCancel: () => void
}

export function ScoreInput({ match, players, targetScore, onSave, onCancel }: ScoreInputProps) {
  const [score1, setScore1] = useState(match.score1)
  const [score2, setScore2] = useState(match.score2)

  const getPlayerName = (playerId: string) => {
    return players.find((p) => p.id === playerId)?.name || "Unknown"
  }

  const team1Names = match.team1.map(getPlayerName)
  const team2Names = match.team2.map(getPlayerName)

  const totalScore = score1 + score2
  const isValidScore = totalScore === targetScore
  const scoreError = totalScore !== targetScore ? `Total skor harus ${targetScore} (saat ini: ${totalScore})` : null

  const handleSave = () => {
    if (isValidScore) {
      onSave(score1, score2)
    }
  }

  const winner = isValidScore ? (score1 > score2 ? 1 : 2) : null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Update Skor</CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex justify-center">
            <Badge variant="outline">
              Court {match.court} - Round {match.round}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Team 1 Score */}
          <div className="space-y-3">
            <div className="text-center">
              <div className="font-medium text-sm text-muted-foreground">Tim 1</div>
              <div className="font-semibold">{team1Names.join(" & ")}</div>
            </div>
            <div className="flex items-center justify-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setScore1(Math.max(0, score1 - 1))}
                disabled={score1 <= 0}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <div className="text-4xl font-bold text-primary w-16 text-center">{score1}</div>
              <Button variant="outline" size="icon" onClick={() => setScore1(score1 + 1)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="text-center text-muted-foreground font-medium">VS</div>

          {/* Team 2 Score */}
          <div className="space-y-3">
            <div className="text-center">
              <div className="font-medium text-sm text-muted-foreground">Tim 2</div>
              <div className="font-semibold">{team2Names.join(" & ")}</div>
            </div>
            <div className="flex items-center justify-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setScore2(Math.max(0, score2 - 1))}
                disabled={score2 <= 0}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <div className="text-4xl font-bold text-accent w-16 text-center">{score2}</div>
              <Button variant="outline" size="icon" onClick={() => setScore2(score2 + 1)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Game Status */}
          <div className="text-center space-y-2">
            <div className="text-sm text-muted-foreground">Target: {targetScore} poin total</div>

            {scoreError && (
              <div className="flex items-center justify-center space-x-2 text-red-500 text-sm">
                <AlertCircle className="h-4 w-4" />
                <span>{scoreError}</span>
              </div>
            )}

            {winner && isValidScore && (
              <Badge variant="default" className="text-sm">
                Pemenang: Tim {winner} ({winner === 1 ? team1Names.join(" & ") : team2Names.join(" & ")})
              </Badge>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
              Batal
            </Button>
            <Button onClick={handleSave} className="flex-1" disabled={!isValidScore}>
              <Save className="h-4 w-4 mr-2" />
              Simpan
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
