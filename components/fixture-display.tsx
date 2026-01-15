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
      
      // Try modern Clipboard API first
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
        return
      }
      
      // Fallback for Safari and older browsers
      const textArea = document.createElement("textarea")
      textArea.value = text
      textArea.style.position = "fixed"
      textArea.style.left = "-999999px"
      textArea.style.top = "-999999px"
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()
      
      try {
        const successful = document.execCommand("copy")
        if (successful) {
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        } else {
          throw new Error("Copy command failed")
        }
      } catch (err) {
        console.warn("Copy failed:", err)
        // Show alert as last resort
        alert("Copy failed. Please select and copy manually:\n\n" + text.substring(0, 100) + "...")
      } finally {
        document.body.removeChild(textArea)
      }
    } catch (err) {
      console.error("Failed to copy:", err)
      // Last resort: show text in alert
      const text = formatFixturesAsText()
      alert("Please copy manually:\n\n" + text.substring(0, 500) + (text.length > 500 ? "..." : ""))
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

      <CardContent className="flex-1 flex flex-col gap-4 sm:gap-6 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {/* Rounds */}
        <div className="space-y-6 sm:space-y-8">
          {rounds.map((roundFixtures, roundIndex) => (
            <div key={roundIndex} className="space-y-4">
              <button
                onClick={() => toggleRound(roundIndex)}
                className="w-full flex items-center justify-between group touch-manipulation pb-2 border-b border-muted-foreground"
              >
                <h3 className="font-bold text-lg sm:text-xl tracking-tight text-primary group-hover:text-accent">
                  Round {roundIndex + 1}
                </h3>
                <span className="text-sm text-muted-foreground">
                  {roundFixtures.length} {roundFixtures.length === 1 ? "match" : "matches"}{" "}
                  <span className="text-xl font-bold text-accent ml-2">{expandedRounds.has(roundIndex) ? "−" : "+"}</span>
                </span>
              </button>

              {expandedRounds.has(roundIndex) && (
                <div className="space-y-4 pl-2 sm:pl-4">
                  {roundFixtures.map((fixture, matchIndex) => (
                    <div key={matchIndex} className="space-y-2">
                      <div className="text-xs font-medium text-muted-foreground">
                        Court {fixture.court}
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
                        {/* Team A */}
                        <div className="flex-1 text-sm sm:text-base font-semibold text-primary">
                          {fixture.teamA.join(" & ")}
                        </div>

                        {/* VS */}
                        <div className="text-xs sm:text-sm text-muted-foreground font-medium">
                          vs
                        </div>

                        {/* Team B */}
                        <div className="flex-1 text-sm sm:text-base font-semibold text-primary text-left sm:text-right">
                          {fixture.teamB.join(" & ")}
                        </div>
                      </div>
                      {fixture.restingPlayer && (
                        <div className="text-xs text-muted-foreground pt-1">
                          Resting: <span className="font-semibold text-accent">{fixture.restingPlayer}</span>
                        </div>
                      )}
                      {matchIndex < roundFixtures.length - 1 && (
                        <div className="border-t border-muted-foreground pt-4 mt-4"></div>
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
