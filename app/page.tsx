"use client"

import { useState } from "react"
import { PlayerSetup } from "@/components/player-setup"
import { FixtureDisplay } from "@/components/fixture-display"
import { type Fixture, generateFixtures } from "@/lib/fixture-generator"

export default function Home() {
  const [fixtures, setFixtures] = useState<Fixture[] | null>(null)
  const [players, setPlayers] = useState<string[]>([])
  const [courts, setCourts] = useState<number>(1)
  const [resetKey, setResetKey] = useState<number>(0)

  const handleGenerateFixtures = (playerNames: string[], courtCount: number) => {
    try {
      const generatedFixtures = generateFixtures(playerNames, courtCount)
      setFixtures(generatedFixtures)
      setPlayers(playerNames)
      setCourts(courtCount)
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error generating fixtures")
    }
  }

  const handleReset = () => {
    setFixtures(null)
    setPlayers([])
    setResetKey((prev) => prev + 1) // Force PlayerSetup to reset by changing key
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden paper-texture">
      {/* Japanese stationary grid - ruled paper lines */}
      <div className="fixed inset-0 washi-grid pointer-events-none" />
      
      {/* Subtle top border like paper edge */}
      <div className="fixed top-0 left-0 right-0 h-px bg-border" />
      
      <header className="border-b border-primary bg-card/95 backdrop-blur-sm sticky top-0 z-40 relative paper-shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-4 sm:py-6 lg:py-8">
          <div className="flex items-start gap-4 sm:gap-6 mb-3 sm:mb-4">
            <div className="w-10 h-10 sm:w-14 sm:h-14 border-2 border-primary bg-card flex items-center justify-center paper-shadow flex-shrink-0">
              <span className="text-primary font-bold text-xl sm:text-2xl">⚿</span>
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-primary mb-1 leading-tight">
                Badminton Fixture
              </h1>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-accent tracking-wide">
                Generator
              </h2>
            </div>
          </div>
          <div className="border-l-2 border-muted-foreground pl-3 sm:pl-6 mt-3 sm:mt-4">
            <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
              Create fair match schedules with balanced playtime and zero repeated pairings
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-8 lg:py-12 relative z-10">
        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
          {/* Setup Section */}
          <div className="lg:col-span-1 order-1 lg:order-1">
            <PlayerSetup key={resetKey} onGenerateFixtures={handleGenerateFixtures} />
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2 order-2 lg:order-2">
            {fixtures ? (
              <FixtureDisplay
                fixtures={fixtures}
                players={players}
                courts={courts}
                onReset={handleReset}
              />
            ) : (
              <div className="bg-card border-2 border-primary p-16 text-center relative paper-shadow paper-texture">
                <div className="text-7xl mb-8 text-primary opacity-60">📋</div>
                <h3 className="text-2xl font-bold text-primary mb-4">
                  No Fixtures Generated Yet
                </h3>
                <div className="border-t border-muted-foreground pt-6 max-w-md mx-auto">
                  <p className="text-muted-foreground leading-relaxed">
                    Fill in your player details and court count to generate fair match fixtures.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
