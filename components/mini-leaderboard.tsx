"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, ChevronDown, ChevronUp } from "lucide-react";
import type { Player } from "@/types/tournament";

interface MiniLeaderboardProps {
  players: Player[];
  maxPlayers?: number;
}

export function MiniLeaderboard({
  players,
  maxPlayers = 3,
}: MiniLeaderboardProps) {
  const [showAll, setShowAll] = useState(false);

  // Sort players by points (descending)
  const sortedPlayers = [...players].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;

    const aRatio = a.wins + a.losses > 0 ? a.wins / (a.wins + a.losses) : 0;
    const bRatio = b.wins + b.losses > 0 ? b.wins / (b.wins + b.losses) : 0;
    return bRatio - aRatio;
  });

  const displayedPlayers = showAll
    ? sortedPlayers
    : sortedPlayers.slice(0, maxPlayers);

  if (sortedPlayers.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      {sortedPlayers.length > maxPlayers && (
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAll(!showAll)}
            className="text-primary hover:bg-primary/10 rounded-full px-4 h-8"
          >
            {showAll ? (
              <>
                <ChevronUp className="h-3 w-3 mr-1" />
                Show Less
              </>
            ) : (
              <>
                <ChevronDown className="h-3 w-3 mr-1" />
                View All ({sortedPlayers.length})
              </>
            )}
          </Button>
        </div>
      )}

      {/* Player List */}
      <div className="space-y-3">
        {displayedPlayers.map((player, index) => {
          const position =
            sortedPlayers.findIndex((p) => p.id === player.id) + 1;
          const totalGames = player.wins + player.losses;

          return (
            <div
              key={player.id}
              className="flex items-center justify-between bg-secondary/30 rounded-2xl p-4 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    position === 1
                      ? "bg-gradient-to-r from-yellow-400 to-yellow-600 text-black"
                      : position === 2
                      ? "bg-gradient-to-r from-gray-300 to-gray-500 text-black"
                      : position === 3
                      ? "bg-gradient-to-r from-orange-400 to-orange-600 text-white"
                      : "bg-primary/20 text-primary"
                  }`}
                >
                  {position <= 3 ? <Trophy className="h-4 w-4" /> : position}
                </div>
                <div>
                  <div className="font-medium text-foreground">
                    {player.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {player.wins}W • {player.losses}L
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-primary">
                  {player.points}
                </div>
                <div className="text-xs text-muted-foreground">points</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
