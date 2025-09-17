"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Medal, Award } from "lucide-react"
import type { Player } from "@/types/tournament"

interface LeaderboardProps {
  players: Player[]
  showDetailed?: boolean
}

export function Leaderboard({ players, showDetailed = false }: LeaderboardProps) {
  // Sort players by points (descending), then by wins, then by win ratio
  const sortedPlayers = [...players].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    if (b.wins !== a.wins) return b.wins - a.wins

    const aRatio = a.wins + a.losses > 0 ? a.wins / (a.wins + a.losses) : 0
    const bRatio = b.wins + b.losses > 0 ? b.wins / (b.wins + b.losses) : 0
    return bRatio - aRatio
  })

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />
      default:
        return (
          <div className="h-5 w-5 flex items-center justify-center text-sm font-bold text-muted-foreground">
            {position}
          </div>
        )
    }
  }

  const getRankBadgeVariant = (position: number) => {
    switch (position) {
      case 1:
        return "default"
      case 2:
        return "secondary"
      case 3:
        return "outline"
      default:
        return "outline"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          Leaderboard - Semua Pemain
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {sortedPlayers.map((player, index) => {
          const position = index + 1
          const totalGames = player.wins + player.losses
          const winRate = totalGames > 0 ? Math.round((player.wins / totalGames) * 100) : 0

          return (
            <div
              key={player.id}
              className={`flex items-center justify-between p-3 rounded-lg border ${
                position <= 3 ? "bg-muted/50 border-primary/20" : "bg-card"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8">{getRankIcon(position)}</div>
                <div>
                  <div className="font-medium">{player.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {player.wins}W - {player.losses}L ({winRate}%) | {player.gamesPlayed} games
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {showDetailed && (
                  <div className="text-right text-xs text-muted-foreground">
                    <div>Menang: {player.wins}</div>
                    <div>Kalah: {player.losses}</div>
                    <div>Main: {player.gamesPlayed}</div>
                  </div>
                )}
                <div className="text-right">
                  <Badge variant={getRankBadgeVariant(position)} className="font-bold">
                    {player.points} pts
                  </Badge>
                  <div className="text-xs text-muted-foreground mt-1">#{position}</div>
                </div>
              </div>
            </div>
          )
        })}

        {sortedPlayers.length === 0 && (
          <div className="text-center text-muted-foreground py-8">Belum ada data pemain</div>
        )}
      </CardContent>
    </Card>
  )
}
