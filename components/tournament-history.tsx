"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { History, Trophy, Users, Calendar, Trash2 } from "lucide-react"
import { getTournamentHistory, clearTournamentHistory, type TournamentHistory } from "@/utils/storage"

export function TournamentHistoryComponent() {
  const [history, setHistory] = useState<TournamentHistory[]>([])
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    setHistory(getTournamentHistory())
  }, [])

  const handleClearHistory = () => {
    clearTournamentHistory()
    setHistory([])
    setShowConfirm(false)
  }

  if (history.length === 0) {
    return null
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4" />
            Riwayat Turnamen
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowConfirm(true)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-3 w-3 mr-1" />
            Hapus
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {showConfirm && (
          <div className="p-3 rounded-lg border border-red-200 bg-red-50 space-y-3">
            <p className="text-sm text-red-800">Yakin ingin menghapus semua riwayat turnamen?</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setShowConfirm(false)}>
                Batal
              </Button>
              <Button size="sm" variant="destructive" onClick={handleClearHistory}>
                Hapus Semua
              </Button>
            </div>
          </div>
        )}

        {history.slice(0, 5).map((tournament) => (
          <div key={tournament.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {tournament.mode.charAt(0).toUpperCase() + tournament.mode.slice(1)}
                </Badge>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="h-3 w-3" />
                  {tournament.playerCount}
                </div>
              </div>
              {tournament.winner && (
                <div className="flex items-center gap-1 text-xs">
                  <Trophy className="h-3 w-3 text-yellow-500" />
                  <span className="font-medium">{tournament.winner}</span>
                </div>
              )}
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {formatDate(tournament.completedAt)}
              </div>
            </div>
          </div>
        ))}

        {history.length > 5 && (
          <div className="text-center text-xs text-muted-foreground">Dan {history.length - 5} turnamen lainnya...</div>
        )}
      </CardContent>
    </Card>
  )
}
