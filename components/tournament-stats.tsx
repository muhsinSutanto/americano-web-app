"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCurrentRound } from "@/utils/match-generator";
import type { Tournament } from "@/types/tournament";

interface TournamentStatsProps {
  tournament: Tournament;
}

export function TournamentStats({ tournament }: TournamentStatsProps) {
  const completedMatches = tournament.matches.filter(
    (match) => match.completed
  );
  const totalMatches = tournament.matches.length;
  const progressPercentage =
    totalMatches > 0
      ? Math.round((completedMatches.length / totalMatches) * 100)
      : 0;

  const currentRound = getCurrentRound(tournament.matches);
  const currentRoundMatches = tournament.matches.filter(
    (match) => match.round === currentRound
  );
  const completedCurrentRound = currentRoundMatches.filter(
    (match) => match.completed
  ).length;

  return (
    <div className="space-y-4">
      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-primary/10 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-primary">
            {tournament.players.length}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Players</div>
        </div>
        <div className="bg-accent/10 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-accent">
            {tournament.courts}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Courts</div>
        </div>
        <div className="bg-green-500/10 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-green-500">
            {tournament.targetScore}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Target</div>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-foreground">
            Tournament Progress
          </span>
          <span className="text-sm font-bold text-primary">
            {progressPercentage}%
          </span>
        </div>
        <div className="w-full bg-secondary rounded-full h-3">
          <div
            className="bg-gradient-to-r from-primary to-accent h-3 rounded-full transition-all duration-500 shadow-sm"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <div className="text-xs text-muted-foreground text-center">
          {completedMatches.length} of {totalMatches} matches completed
        </div>
      </div>

      {/* Badges */}
      <div className="flex justify-center gap-2 flex-wrap">
        <Badge
          variant="outline"
          className="text-xs bg-card/50 border-border rounded-full px-3 py-1"
        >
          Round {currentRound}/{tournament.totalRounds}
        </Badge>
        <Badge
          variant="secondary"
          className="text-xs bg-secondary rounded-full px-3 py-1"
        >
          {tournament.mode.charAt(0).toUpperCase() + tournament.mode.slice(1)}
        </Badge>
        {tournament.completed && (
          <Badge className="text-xs bg-green-500 hover:bg-green-600 rounded-full px-3 py-1">
            ✓ Completed
          </Badge>
        )}
      </div>

      {/* Current Round Progress */}
      {currentRoundMatches.length > 0 && (
        <div className="bg-secondary/30 rounded-2xl p-4 text-center">
          <div className="text-sm font-medium text-foreground mb-2">
            Current Round Progress
          </div>
          <div className="text-xs text-muted-foreground mb-2">
            {completedCurrentRound}/{currentRoundMatches.length} matches
            completed
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className="bg-accent h-2 rounded-full transition-all duration-300"
              style={{
                width: `${
                  currentRoundMatches.length > 0
                    ? (completedCurrentRound / currentRoundMatches.length) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
