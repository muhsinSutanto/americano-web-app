"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, X } from "lucide-react";
import { TournamentHistoryComponent } from "@/components/tournament-history";
import { calculateMaxAmericanoRounds } from "@/utils/match-generator";
import type { TournamentConfig, GameMode, RoundMode } from "@/types/tournament";

interface TournamentSetupProps {
  onCreateTournament: (config: TournamentConfig) => void;
}

export function TournamentSetup({ onCreateTournament }: TournamentSetupProps) {
  const mode: GameMode = "americano";
  const [competitionName, setCompetitionName] = useState("");
  const [roundMode, setRoundMode] = useState<RoundMode>("full");
  const [playerNames, setPlayerNames] = useState<string[]>(["", "", "", ""]);
  const [courts, setCourts] = useState(1);
  const [targetScore, setTargetScore] = useState(21);
  const [customRounds, setCustomRounds] = useState(5);

  const validPlayerCount = playerNames.filter(
    (name) => name.trim() !== ""
  ).length;
  const maxRounds =
    validPlayerCount >= 4
      ? calculateMaxAmericanoRounds(validPlayerCount)
      : Math.ceil((validPlayerCount * (validPlayerCount - 1)) / (4 * courts));

  const addPlayer = () => {
    setPlayerNames([...playerNames, ""]);
  };

  const removePlayer = (index: number) => {
    if (playerNames.length > 4) {
      setPlayerNames(playerNames.filter((_, i) => i !== index));
    }
  };

  const updatePlayerName = (index: number, name: string) => {
    const updated = [...playerNames];
    updated[index] = name;
    setPlayerNames(updated);
  };

  const handleSubmit = () => {
    const validNames = playerNames.filter((name) => name.trim() !== "");
    if (competitionName.trim() === "") {
      alert("Competition name is required");
      return;
    }
    if (validNames.length < 4) {
      alert("Minimum 4 players required");
      return;
    }

    onCreateTournament({
      name: competitionName.trim(),
      mode,
      roundMode,
      playerNames: validNames,
      courts,
      targetScore,
      totalRounds: roundMode === "custom" ? customRounds : undefined,
    });
  };

  return (
    <div className="min-h-screen relative">
      {/* Background Image with fallback */}
      <div className="absolute inset-0 bg-gray-900 racket-background"></div>

      {/* Black overlay for better readability */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Content wrapper */}
      <div className="relative z-10 p-4">
        <div className="mx-auto max-w-md space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary">
              Americano Tournament
            </h1>
            <p className="text-muted-foreground">
              Perfect for Padel, Tenis or Badminton
            </p>
          </div>

          <TournamentHistoryComponent />
          <Card className="bg-card/90 backdrop-blur-sm border-border">
            <CardContent>
              <div className="p-4 bg-blue-50/80 rounded-lg border border-blue-200">
                <div className="font-medium text-blue-900">Americano</div>
                <div className="text-sm text-slate-600">
                  All players meet with other players
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/90 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle>Competition Name</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="Enter competition name"
                value={competitionName}
                onChange={(e) => setCompetitionName(e.target.value)}
                className="w-full"
              />
            </CardContent>
          </Card>

          <Card className="bg-card/90 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle>Number of Rounds</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={roundMode}
                onValueChange={(value) => setRoundMode(value as RoundMode)}
              >
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="full" id="full" />
                    <Label htmlFor="full" className="flex-1">
                      <div>
                        <div className="font-medium">Full Round</div>
                        <div className="text-sm text-muted-foreground">
                          {validPlayerCount >= 4
                            ? `${maxRounds} rounds`
                            : "Depends on number of players"}
                        </div>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="custom" id="custom" />
                    <Label htmlFor="custom" className="flex-1">
                      <div>
                        <div className="font-medium">Custom Round</div>
                        <div className="text-sm text-muted-foreground">
                          Set your own number of rounds
                        </div>
                      </div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>

              {roundMode === "custom" && (
                <div className="mt-4">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        setCustomRounds(Math.max(1, customRounds - 1))
                      }
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <div className="flex-1 text-center font-bold text-lg">
                      {customRounds}
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        setCustomRounds(Math.min(maxRounds, customRounds + 1))
                      }
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="text-xs text-muted-foreground text-center mt-2">
                    Max: {maxRounds} rounds
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card/90 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Players
                <Badge variant="secondary">
                  {playerNames.filter((n) => n.trim()).length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {playerNames.map((name, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Input
                    placeholder={`Player ${index + 1}`}
                    value={name}
                    onChange={(e) => updatePlayerName(index, e.target.value)}
                    className="flex-1"
                  />
                  {playerNames.length > 4 && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => removePlayer(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                onClick={addPlayer}
                className="w-full bg-transparent"
                disabled={playerNames.length >= 12}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Player
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-card/90 backdrop-blur-sm border-border">
              <CardHeader>
                <CardTitle className="text-sm">Number of Courts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCourts(Math.max(1, courts - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <div className="flex-1 text-center font-bold text-lg">
                    {courts}
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCourts(Math.min(5, courts + 1))}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/90 backdrop-blur-sm border-border">
              <CardHeader>
                <CardTitle className="text-sm">Target Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      setTargetScore(Math.max(10, targetScore - 1))
                    }
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <div className="flex-1 text-center font-bold text-lg">
                    {targetScore}
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      setTargetScore(Math.min(50, targetScore + 1))
                    }
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground text-center mt-2">
                  Team A + Team B = {targetScore}
                </div>
              </CardContent>
            </Card>
          </div>

          <Button onClick={handleSubmit} className="w-full" size="lg">
            Start Tournament
          </Button>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-border/30">
            <div className="text-center space-y-1">
              <p className="text-xs text-muted-foreground/70">
                Created by @Stan
              </p>
              <p className="text-xs text-muted-foreground/50">
                All rights reserved © 2025
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
