"use client";

import { useTournament } from "@/hooks/use-tournament";
import { Leaderboard } from "@/components/leaderboard";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LeaderboardPage() {
  const router = useRouter();
  const { tournament, clearTournament } = useTournament();

  if (!tournament) {
    router.push("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-lg border-b border-border z-10">
        <div className="px-6 py-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="rounded-full bg-card border border-border hover:bg-secondary"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Final Leaderboard
              </h1>
              <p className="text-sm text-muted-foreground">
                {tournament.mode.charAt(0).toUpperCase() +
                  tournament.mode.slice(1)}{" "}
                Tournament
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 pb-6 space-y-6">
        {/* Tournament Completion Banner */}
        {tournament.completed && (
          <div className="bg-gradient-to-r from-primary/20 to-accent/20 rounded-3xl p-6 text-center border border-primary/20">
            <div className="text-4xl mb-2">🏆</div>
            <h2 className="text-lg font-bold text-foreground mb-2">
              Tournament Completed!
            </h2>
            <p className="text-sm text-muted-foreground">
              Congratulations to all players who participated
            </p>
          </div>
        )}

        {/* Leaderboard */}
        <div className="bg-card rounded-3xl p-6 border border-border">
          <Leaderboard players={tournament.players} showDetailed={true} />
        </div>

        {/* Action Button */}
        {tournament.completed && (
          <Button
            onClick={clearTournament}
            variant="outline"
            className="w-full h-14 rounded-2xl bg-secondary/50 border-border text-secondary-foreground hover:bg-secondary transition-all"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Start New Tournament
          </Button>
        )}
      </div>
    </div>
  );
}
