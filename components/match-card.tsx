"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";
import type { Match, Player } from "@/types/tournament";

interface MatchCardProps {
  match: Match;
  players: Player[];
  onMatchClick?: (match: Match) => void;
}

export function MatchCard({ match, players, onMatchClick }: MatchCardProps) {
  const getPlayerName = (playerId: string) => {
    return players.find((p) => p.id === playerId)?.name || "Unknown";
  };

  const team1Names = match.team1.map(getPlayerName);
  const team2Names = match.team2.map(getPlayerName);
  const totalScore = match.score1 + match.score2;

  const waitingPlayerNames = match.waitingPlayers?.map(getPlayerName) || [];

  return (
    <div
      className={`cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg ${
        match.completed
          ? "bg-secondary/50 border border-border/50"
          : "bg-card border border-border shadow-md"
      } rounded-3xl p-5`}
      onClick={() => onMatchClick?.(match)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-xs bg-primary/10 text-primary border-primary/20 rounded-full px-3 py-1"
          >
            R{match.round}
          </Badge>
          <Badge
            variant="outline"
            className="text-xs bg-accent/10 text-accent border-accent/20 rounded-full px-3 py-1"
          >
            Court {match.court}
          </Badge>
        </div>
        <Badge
          className={`text-xs rounded-full px-3 py-1 ${
            match.completed
              ? "bg-green-500 text-white"
              : "bg-primary text-primary-foreground"
          }`}
        >
          {match.completed ? "✓ Finished" : "🔴 Live"}
        </Badge>
      </div>

      {/* Teams and Scores */}
      <div className="space-y-4">
        {/* Team 1 */}
        <div className="flex items-center justify-between bg-secondary/30 rounded-2xl p-3">
          <div className="flex-1">
            <div
              className={`font-medium ${
                match.completed && match.winner === 1
                  ? "text-green-500 font-bold"
                  : "text-foreground"
              }`}
            >
              {team1Names.join(" & ")}
            </div>
            {match.completed && match.winner === 1 && (
              <div className="text-xs text-green-500 mt-1">🏆 Winner</div>
            )}
          </div>
          <div
            className={`text-2xl font-bold ${
              match.completed && match.winner === 1
                ? "text-green-500"
                : "text-primary"
            }`}
          >
            {match.score1}
          </div>
        </div>

        {/* VS Divider */}
        <div className="text-center">
          <div className="text-xs text-muted-foreground font-medium bg-secondary/50 rounded-full w-12 h-6 flex items-center justify-center mx-auto">
            VS
          </div>
        </div>

        {/* Team 2 */}
        <div className="flex items-center justify-between bg-secondary/30 rounded-2xl p-3">
          <div className="flex-1">
            <div
              className={`font-medium ${
                match.completed && match.winner === 2
                  ? "text-green-500 font-bold"
                  : "text-foreground"
              }`}
            >
              {team2Names.join(" & ")}
            </div>
            {match.completed && match.winner === 2 && (
              <div className="text-xs text-green-500 mt-1">🏆 Winner</div>
            )}
          </div>
          <div
            className={`text-2xl font-bold ${
              match.completed && match.winner === 2
                ? "text-green-500"
                : "text-accent"
            }`}
          >
            {match.score2}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between">
        <div className="text-xs text-muted-foreground">
          Total Score: {totalScore}
        </div>
        {match.completed && (
          <div className="text-xs text-green-500 font-medium">
            Match Completed
          </div>
        )}
      </div>

      {/* Waiting Players */}
      {waitingPlayerNames.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>Waiting: {waitingPlayerNames.join(", ")}</span>
          </div>
        </div>
      )}
    </div>
  );
}
