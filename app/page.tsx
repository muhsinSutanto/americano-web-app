"use client";

import { useTournament } from "@/hooks/use-tournament";
import { TournamentSetup } from "@/components/tournament-setup";
import { ContinueDialog } from "@/components/continue-dialog";
import { MatchList } from "@/components/match-list";
import { TournamentStats } from "@/components/tournament-stats";
import { MiniLeaderboard } from "@/components/mini-leaderboard";
import { Button } from "@/components/ui/button";
import { getNextMatches } from "@/utils/match-generator";
export default function HomePage() {
  const {
    tournament,
    showContinueDialog,
    isLoading,
    createTournament,
    continueTournament,
    clearTournament,
    updateMatchScore,
  } = useTournament();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-primary border-t-transparent mx-auto mb-6"></div>
          <p className="text-foreground/70 text-lg">Loading tournament...</p>
        </div>
      </div>
    );
  }

  if (showContinueDialog) {
    return (
      <ContinueDialog
        open={showContinueDialog}
        onContinue={continueTournament}
        onCreateNew={clearTournament}
      />
    );
  }

  if (!tournament) {
    return <TournamentSetup onCreateTournament={createTournament} />;
  }

  const nextMatches = getNextMatches(tournament.matches, tournament.courts);
  const upcomingMatches = tournament.matches.filter(
    (match) => !match.completed && !nextMatches.includes(match)
  );
  const completedMatches = tournament.matches.filter(
    (match) => match.completed
  );

  return (
    <div className="min-h-screen relative">
      {/* Background Image with fallback */}
      <div className="absolute inset-0 bg-gray-900 padel-background"></div>

      {/* Black overlay for better readability */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Content wrapper */}
      <div className="relative z-10">
        {/* Header */}
        <div className="sticky top-0 bg-black/70 backdrop-blur-lg border-b border-border z-20">
          <div className="px-6 py-4">
            <div>
              <p className="text-sm text-muted-foreground">Tournament</p>
              <h1 className="text-xl font-bold text-foreground">
                {tournament.name}
              </h1>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="px-6 pb-6 pt-6 space-y-6">
          {/* Tournament Stats Card */}
          <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-6 border border-border">
            <TournamentStats tournament={tournament} />
          </div>

          {/* Mini Leaderboard Card */}
          <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-6 border border-border">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Top Players
            </h2>
            <MiniLeaderboard players={tournament.players} />
          </div>

          {/* Active Matches */}
          {nextMatches.length > 0 && (
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-6 border border-border">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <h2 className="text-lg font-semibold text-foreground">
                  Active Matches
                </h2>
              </div>
              <MatchList
                matches={nextMatches}
                players={tournament.players}
                targetScore={tournament.targetScore}
                title=""
                onUpdateScore={updateMatchScore}
              />
            </div>
          )}

          {/* Upcoming Matches */}
          {upcomingMatches.length > 0 && (
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-6 border border-border">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Upcoming Matches
              </h2>
              <MatchList
                matches={upcomingMatches}
                players={tournament.players}
                targetScore={tournament.targetScore}
                title=""
                onUpdateScore={updateMatchScore}
                collapsible={true}
                defaultExpanded={false}
                maxHeight="max-h-60"
              />
            </div>
          )}

          {/* Completed Matches */}
          {completedMatches.length > 0 && (
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-6 border border-border">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Recent Results
              </h2>
              <MatchList
                matches={completedMatches.slice(-5)}
                players={tournament.players}
                targetScore={tournament.targetScore}
                title=""
                onUpdateScore={updateMatchScore}
                collapsible={true}
                defaultExpanded={false}
                maxHeight="max-h-60"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4">
            <Button
              variant="outline"
              onClick={clearTournament}
              className="w-full h-14 rounded-2xl bg-secondary/50 border-border text-secondary-foreground hover:bg-secondary transition-all"
            >
              <div className="text-center">
                <div className="text-sm font-medium">New</div>
                <div className="text-xs opacity-70">Tournament</div>
              </div>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
