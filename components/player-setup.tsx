"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface PlayerSetupProps {
  onGenerateFixtures: (players: string[], courts: number) => void
}

export function PlayerSetup({ onGenerateFixtures }: PlayerSetupProps) {
  const [playerCount, setPlayerCount] = useState<number>(4)
  const [courtCount, setCourtCount] = useState<number>(1)
  const [playerNames, setPlayerNames] = useState<string[]>(Array.from({ length: 4 }, () => ""))
  const [step, setStep] = useState<"count" | "names">("count")

  const handlePlayerCountChange = (count: number) => {
    if (count < 4) return // Minimum 4 players for doubles
    if (count > 11) return // Maximum 11 players
    setPlayerCount(count)
    const maxCourts = Math.min(2, Math.floor(count / 4))
    // Enforce: 10+ players require 2 courts
    if (count >= 10 && courtCount === 1) {
      setCourtCount(2)
    } else if (count < 8 && courtCount >= 2) {
      setCourtCount(1)
    } else if (courtCount > maxCourts) {
      setCourtCount(maxCourts)
    }
  }

  const handleCourtCountChange = (count: number) => {
    if (count < 1) return
    if (count > 2) return // Maximum 2 courts
    const maxCourts = Math.min(2, Math.floor(playerCount / 4))
    // Enforce: 2+ courts requires at least 8 players
    if (count >= 2 && playerCount < 8) {
      return // Cannot select 2+ courts with less than 8 players
    }
    // Enforce: 10+ players require 2+ courts
    if (playerCount >= 10 && count === 1) {
      return // Cannot select 1 court with 10+ players
    }
    if (count > maxCourts) return
    setCourtCount(count)
  }

  const handleNameChange = (index: number, name: string) => {
    const newNames = [...playerNames]
    newNames[index] = name
    setPlayerNames(newNames)
  }

  const handleContinue = () => {
    const maxCourts = Math.min(2, Math.floor(playerCount / 4))
    if (courtCount > maxCourts) {
      alert(`Maximum courts for ${playerCount} players is ${maxCourts}`)
      return
    }
    // Enforce: 2+ courts requires at least 8 players
    if (courtCount >= 2 && playerCount < 8) {
      alert("2 courts require at least 8 players")
      setCourtCount(1)
      return
    }
    // Enforce: 10+ players require 2+ courts
    if (playerCount >= 10 && courtCount === 1) {
      alert("10+ players require 2+ courts")
      setCourtCount(2)
      return
    }
    setPlayerNames(Array.from({ length: playerCount }, (_, i) => playerNames[i] || ""))
    setStep("names")
  }

  const handleGenerate = () => {
    const validNames = playerNames.filter((name) => name.trim().length > 0)
    if (validNames.length !== playerCount) {
      alert("Please enter names for all players")
      return
    }
    onGenerateFixtures(validNames, courtCount)
  }

  return (
    <Card className="h-full flex flex-col lg:sticky lg:top-20 border-2 border-primary bg-card relative paper-shadow paper-texture">
      <CardHeader className="border-b border-muted-foreground pb-6">
        <CardTitle className="text-2xl font-bold tracking-tight text-primary mb-2">
          Setup
        </CardTitle>
        <CardDescription className="text-muted-foreground text-sm leading-relaxed">
          {step === "count" ? "Configure player and court details" : "Enter player names"}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-6 sm:gap-8 p-4 sm:p-6 lg:p-8">
        {step === "count" ? (
          <>
            {/* Player Count Selection */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-foreground">
                  Number of Players
                </label>
                <span className="text-4xl font-bold text-primary">{playerCount}</span>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="4"
                  max="11"
                  step="1"
                  value={playerCount}
                  onChange={(e) => handlePlayerCountChange(Number.parseInt(e.target.value))}
                  className="w-full h-1.5 bg-secondary appearance-none cursor-pointer accent-primary"
                  style={{
                    background: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${((playerCount - 4) / 7) * 100}%, var(--secondary) ${((playerCount - 4) / 7) * 100}%, var(--secondary) 100%)`
                  }}
                />
                <div className="flex justify-between mt-3 text-xs text-muted-foreground">
                  <span>4</span>
                  <span>11</span>
                </div>
              </div>
              <div className="border-l-2 border-muted-foreground pl-4 pt-2">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Minimum 4 players, maximum 11 players. Odd numbers supported (one sits out each round)
                </p>
              </div>
            </div>

            {/* Court Count Selection */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-foreground">
                  Number of Courts
                </label>
                <span className="text-4xl font-bold text-accent">{courtCount}</span>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => handleCourtCountChange(courtCount - 1)}
                  disabled={courtCount <= 1}
                  className="border-2 border-primary text-primary font-bold text-lg sm:text-xl w-12 h-12 sm:w-14 sm:h-14 hover:bg-primary hover:text-background disabled:opacity-30 disabled:cursor-not-allowed paper-shadow touch-manipulation"
                >
                  −
                </Button>
                <input
                  type="number"
                  min="1"
                  max={Math.min(2, Math.floor(playerCount / 4))}
                  value={courtCount}
                  onChange={(e) => {
                    const newCount = Math.max(1, Math.min(2, Number.parseInt(e.target.value) || 1))
                    // Enforce: 2+ courts requires at least 8 players
                    if (newCount >= 2 && playerCount < 8) {
                      return // Cannot set to 2+ courts with less than 8 players
                    }
                    // Enforce: 10+ players require 2+ courts
                    if (playerCount >= 10 && newCount === 1) {
                      return // Cannot set to 1 court with 10+ players
                    }
                    handleCourtCountChange(newCount)
                  }}
                  className="flex-1 px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-primary text-center bg-background text-foreground font-bold text-lg sm:text-xl focus:outline-none focus:ring-1 focus:ring-primary paper-shadow"
                />
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => handleCourtCountChange(courtCount + 1)}
                  disabled={
                    courtCount >= Math.min(2, Math.floor(playerCount / 4)) ||
                    (courtCount === 1 && playerCount < 8) ||
                    (playerCount >= 10 && courtCount === 1)
                  }
                  className="border-2 border-primary text-primary font-bold text-lg sm:text-xl w-12 h-12 sm:w-14 sm:h-14 hover:bg-primary hover:text-background disabled:opacity-30 disabled:cursor-not-allowed paper-shadow touch-manipulation"
                >
                  +
                </Button>
              </div>
              <div className="border-l-2 border-muted-foreground pl-4 pt-2">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {playerCount < 8
                    ? "2+ courts require at least 8 players"
                    : playerCount >= 10
                      ? "10+ players require 2 courts"
                      : `Max ${Math.min(2, Math.floor(playerCount / 4))} courts for ${playerCount} players`}
                </p>
              </div>
            </div>

            <Button 
              onClick={handleContinue} 
              className="w-full mt-6 sm:mt-8 border-2 border-primary bg-primary text-background font-semibold text-sm sm:text-base py-4 sm:py-5 hover:bg-accent hover:border-accent transition-all paper-shadow touch-manipulation" 
              size="lg"
            >
              Continue →
            </Button>
          </>
        ) : (
          <>
            {/* Player Names Input */}
            <div className="space-y-4 flex-1">
              <label className="block text-sm font-semibold text-foreground border-b border-muted-foreground pb-3 mb-4">
                Player Names
              </label>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {playerNames.map((name, index) => (
                  <div key={index} className="space-y-1.5">
                    <label className="block text-xs font-medium text-muted-foreground">
                      Player {index + 1}
                    </label>
                    <Input
                      value={name}
                      onChange={(e) => handleNameChange(index, e.target.value)}
                      placeholder="Enter name"
                      className="text-sm border-2 border-muted-foreground bg-background text-foreground focus:border-primary focus:ring-1 focus:ring-primary paper-shadow"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-6 border-t border-muted-foreground">
              <Button 
                variant="outline" 
                onClick={() => setStep("count")} 
                className="flex-1 border-2 border-primary text-primary font-semibold py-3 sm:py-4 hover:bg-primary hover:text-background paper-shadow touch-manipulation"
              >
                ← Back
              </Button>
              <Button 
                onClick={handleGenerate} 
                className="flex-1 border-2 border-accent bg-accent text-background font-semibold py-3 sm:py-4 hover:bg-primary hover:border-primary paper-shadow touch-manipulation" 
                size="lg"
              >
                Generate
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
