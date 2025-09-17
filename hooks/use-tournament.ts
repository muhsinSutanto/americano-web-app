"use client";

import { useState, useEffect } from "react";
import type { Tournament, TournamentConfig, Player } from "@/types/tournament";
import {
  generateMatches,
  calculateMaxAmericanoRounds,
} from "@/utils/match-generator";
import {
  loadTournament,
  clearCurrentTournament,
  hasActiveTournament,
  enableAutoSave,
} from "@/utils/storage";

export function useTournament() {
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [showContinueDialog, setShowContinueDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing tournament on mount
    const checkExistingTournament = () => {
      if (hasActiveTournament()) {
        setShowContinueDialog(true);
      }
      setIsLoading(false);
    };

    // Small delay to prevent flash
    const timer = setTimeout(checkExistingTournament, 100);
    return () => clearTimeout(timer);
  }, []);

  // Auto-save whenever tournament changes
  useEffect(() => {
    if (tournament) {
      enableAutoSave(tournament);
    }
  }, [tournament]);

  const createTournament = (config: TournamentConfig) => {
    const players: Player[] = config.playerNames.map((name, index) => ({
      id: `player-${index}`,
      name,
      wins: 0,
      losses: 0,
      points: 0,
      gamesPlayed: 0, // Added gamesPlayed tracking
    }));

    const maxRounds =
      config.mode === "americano"
        ? calculateMaxAmericanoRounds(players.length)
        : Math.ceil(
            (players.length * (players.length - 1)) / (4 * config.courts)
          );

    const totalRounds =
      config.roundMode === "custom" && config.totalRounds
        ? Math.min(config.totalRounds, maxRounds)
        : maxRounds;

    const matches = generateMatches(
      players,
      config.mode,
      config.courts,
      totalRounds
    );

    const newTournament: Tournament = {
      id: `tournament-${Date.now()}`,
      name: config.name,
      mode: config.mode,
      roundMode: config.roundMode, // Added roundMode
      players,
      matches,
      courts: config.courts,
      targetScore: config.targetScore,
      totalRounds, // Added totalRounds
      maxRounds, // Added maxRounds
      currentRound: 1,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTournament(newTournament);
    setShowContinueDialog(false);
  };

  const continueTournament = () => {
    const savedTournament = loadTournament();
    if (savedTournament) {
      setTournament(savedTournament);
    }
    setShowContinueDialog(false);
  };

  const clearTournament = () => {
    clearCurrentTournament();
    setTournament(null);
    setShowContinueDialog(false);
  };

  const updateTournament = (updatedTournament: Tournament) => {
    setTournament(updatedTournament);
  };

  const updateMatchScore = (
    matchId: string,
    score1: number,
    score2: number
  ) => {
    if (!tournament) return;

    const updatedMatches = tournament.matches.map((match) => {
      if (match.id === matchId) {
        const totalScore = score1 + score2;
        const completed = totalScore >= tournament.targetScore;
        const winner: 1 | 2 | undefined = completed
          ? score1 > score2
            ? 1
            : 2
          : undefined;

        return {
          ...match,
          score1,
          score2,
          completed,
          winner,
        };
      }
      return match;
    });

    // Update player stats
    const updatedPlayers = tournament.players.map((player) => {
      const playerMatches = updatedMatches.filter(
        (match) =>
          match.team1.includes(player.id) || match.team2.includes(player.id)
      );

      let wins = 0;
      let losses = 0;
      let points = 0;
      let gamesPlayed = 0; // Track games played

      playerMatches.forEach((match) => {
        if (match.completed && match.winner) {
          const isInTeam1 = match.team1.includes(player.id);
          const isInTeam2 = match.team2.includes(player.id);

          gamesPlayed++; // Increment games played

          if (
            (isInTeam1 && match.winner === 1) ||
            (isInTeam2 && match.winner === 2)
          ) {
            wins++;
            points += 3; // 3 points for win
          } else {
            losses++;
          }

          // Add points scored
          if (isInTeam1) {
            points += match.score1;
          } else if (isInTeam2) {
            points += match.score2;
          }
        }
      });

      return {
        ...player,
        wins,
        losses,
        points,
        gamesPlayed, // Added gamesPlayed to player stats
      };
    });

    const allMatchesCompleted = updatedMatches.every(
      (match) => match.completed
    );

    const updatedTournament = {
      ...tournament,
      matches: updatedMatches,
      players: updatedPlayers,
      completed: allMatchesCompleted,
    };

    updateTournament(updatedTournament);
  };

  return {
    tournament,
    showContinueDialog,
    isLoading,
    createTournament,
    continueTournament,
    clearTournament,
    updateTournament,
    updateMatchScore,
  };
}
