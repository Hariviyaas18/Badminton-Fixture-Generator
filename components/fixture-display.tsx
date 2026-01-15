"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Fixture } from "@/lib/fixture-generator"

interface FixtureDisplayProps {
  fixtures: Fixture[]
  players: string[]
  courts: number
  onReset: () => void
}

export function FixtureDisplay({ fixtures, players, courts, onReset }: FixtureDisplayProps) {
  const [expandedRounds, setExpandedRounds] = useState<Set<number>>(new Set([0]))
  const [copied, setCopied] = useState(false)

  const toggleRound = (roundIndex: number) => {
    const newExpanded = new Set(expandedRounds)
    if (newExpanded.has(roundIndex)) {
      newExpanded.delete(roundIndex)
    } else {
      newExpanded.add(roundIndex)
    }
    setExpandedRounds(newExpanded)
  }

  // Group fixtures by round
  const rounds = fixtures.reduce((acc, fixture) => {
    const roundIndex = fixture.round - 1
    if (!acc[roundIndex]) {
      acc[roundIndex] = []
    }
    acc[roundIndex].push(fixture)
    return acc
  }, [] as Fixture[][])

  // Format fixtures as text for copying
  const formatFixturesAsText = (): string => {
    let text = `Badminton Fixture Schedule\n`
    text += `${rounds.length} rounds × ${courts} court${courts > 1 ? "s" : ""} = ${fixtures.length} matches\n\n`
    
    rounds.forEach((roundFixtures, roundIndex) => {
      text += `Round ${roundIndex + 1}\n`
      text += `${"=".repeat(30)}\n`
      
      roundFixtures.forEach((fixture) => {
        text += `Court ${fixture.court}:\n`
        text += `  ${fixture.teamA.join(" & ")} vs ${fixture.teamB.join(" & ")}\n`
        if (fixture.restingPlayer) {
          text += `  Resting: ${fixture.restingPlayer}\n`
        }
        text += `\n`
      })
      text += `\n`
    })
    
    return text.trim()
  }

  const handleCopy = async () => {
    try {
      const text = formatFixturesAsText()
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
      // Fallback for older browsers
      const textArea = document.createElement("textarea")
      textArea.value = formatFixturesAsText()
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand("copy")
      document.body.removeChild(textArea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <Card className="h-full flex flex-col border-2 border-primary bg-card relative paper-shadow paper-texture">
      <CardHeader className="border-b border-muted-foreground pb-4 sm:pb-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight text-primary mb-2">
              Generated Fixtures
            </CardTitle>
            <CardDescription className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
              {rounds.length} rounds × {courts} court{courts > 1 ? "s" : ""} = {fixtures.length} matches
            </CardDescription>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleCopy}
              className="flex-1 sm:flex-none border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-background paper-shadow touch-manipulation"
            >
              {copied ? "✓ Copied!" : "📋 Copy"}
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onReset}
              className="flex-1 sm:flex-none border-2 border-destructive text-destructive font-semibold hover:bg-destructive hover:text-background paper-shadow touch-manipulation"
            >
              Reset
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-6 sm:gap-8 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {/* Rounds */}
        <div className="space-y-3 sm:space-y-4">
          {rounds.map((roundFixtures, roundIndex) => (
            <div key={roundIndex} className="border-2 border-primary overflow-hidden bg-card paper-shadow">
              <button
                onClick={() => toggleRound(roundIndex)}
                className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-secondary border-b border-muted-foreground hover:bg-secondary/80 transition-all flex items-center justify-between group touch-manipulation"
              >
                <h3 className="font-bold text-base sm:text-lg tracking-tight text-primary group-hover:text-accent">
                  Round {roundIndex + 1}
                </h3>
                <span className="text-xs sm:text-sm text-muted-foreground">
                  {roundFixtures.length} {roundFixtures.length === 1 ? "match" : "matches"}{" "}
                  <span className="text-lg sm:text-xl font-bold text-accent ml-2">{expandedRounds.has(roundIndex) ? "−" : "+"}</span>
                </span>
              </button>

              {expandedRounds.has(roundIndex) && (
                <div className="p-4 sm:p-6 space-y-3 sm:space-y-4 bg-background">
                  {roundFixtures.map((fixture, matchIndex) => (
                    <div key={matchIndex} className="p-4 sm:p-5 bg-card border-2 border-muted-foreground relative paper-shadow paper-texture">
                      <div className="absolute top-0 left-0 bg-accent text-background px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold">
                        Court {fixture.court}
                      </div>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-6 mt-6 sm:mt-8">
                        {/* Team A */}
                        <div className="flex-1 border-2 border-primary p-3 sm:p-4 bg-background paper-shadow">
                          <div className="text-sm sm:text-base font-semibold text-primary leading-relaxed text-center sm:text-left">
                            {fixture.teamA.join(" & ")}
                          </div>
                        </div>

                        {/* VS */}
                        <div className="px-4 sm:px-5 py-2 bg-accent text-background text-xs sm:text-sm font-semibold whitespace-nowrap border-2 border-primary paper-shadow text-center">
                          vs
                        </div>

                        {/* Team B */}
                        <div className="flex-1 border-2 border-primary p-3 sm:p-4 bg-background text-center sm:text-right paper-shadow">
                          <div className="text-sm sm:text-base font-semibold text-primary leading-relaxed">
                            {fixture.teamB.join(" & ")}
                          </div>
                        </div>
                      </div>
                      {fixture.restingPlayer && (
                        <div className="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-muted-foreground">
                          <div className="text-xs text-muted-foreground leading-relaxed text-center sm:text-left">
                            Resting: <span className="font-semibold text-accent">{fixture.restingPlayer}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
