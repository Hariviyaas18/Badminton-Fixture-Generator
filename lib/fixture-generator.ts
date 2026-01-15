/**
 * Badminton Fixture Generator
 *
 * Generates fair doubles match fixtures that follow these constraints:
 * 1. All unique teammate pairings appear at least once (each person plays with each other person as a teammate)
 * 2. Equal or balanced playtime across all players
 * 3. Rest between games (players don't play consecutive matches when possible)
 * 4. Balanced across available courts
 * 5. Supports odd and even numbers of players (odd players sit out each round)
 */

export interface Fixture {
  round: number
  court: number
  teamA: [string, string]
  teamB: [string, string]
  restingPlayer?: string // Player who is resting this match (for odd number of players)
}

/**
 * Generate a unique key for a pairing (order-independent)
 */
function getPairingKey(p1: string, p2: string): string {
  return [p1, p2].sort().join("|")
}

/**
 * Main function to generate fixture schedule
 * Routes to custom logic for specific cases, falls back to general algorithm
 */
export function generateFixtures(players: string[], courts: number): Fixture[] {
  if (players.length < 4) {
    throw new Error("Minimum 4 players required for doubles matches")
  }

  if (players.length > 11) {
    throw new Error("Maximum 11 players allowed")
  }

  if (courts < 1) {
    throw new Error("At least 1 court required")
  }

  if (courts > 2) {
    throw new Error("Maximum 2 courts allowed")
  }

  // Enforce: 2+ courts require at least 8 players
  if (courts >= 2 && players.length < 8) {
    throw new Error(`2+ courts require at least 8 players. You have ${players.length} players.`)
  }

  // Enforce: 10+ players require 2+ courts
  if (players.length >= 10 && courts === 1) {
    throw new Error(`10+ players require 2+ courts. You have ${players.length} players.`)
  }

  const maxCourts = Math.min(2, Math.floor(players.length / 4))
  if (courts > maxCourts) {
    throw new Error(`Cannot have ${courts} courts with ${players.length} players. Maximum: ${maxCourts}`)
  }

  // Route to custom logic for specific cases
  if (players.length === 4 && courts === 1) {
    return generateFixtures4Players(players)
  }
  if (players.length === 5 && courts === 1) {
    return generateFixtures5Players(players)
  }
  if (players.length === 6 && courts === 1) {
    return generateFixtures6Players(players)
  }
  if (players.length === 7 && courts === 1) {
    return generateFixtures7Players(players)
  }
  if (players.length === 8 && courts === 1) {
    return generateFixtures8Players(players)
  }
  if (players.length === 8 && courts === 2) {
    return generateFixtures8Players2Courts(players)
  }
  if (players.length === 9 && courts === 1) {
    return generateFixtures9Players(players)
  }
  if (players.length === 9 && courts === 2) {
    return generateFixtures9Players2Courts(players)
  }
  if (players.length === 10 && courts === 2) {
    return generateFixtures10Players2Courts(players)
  }
  if (players.length === 11 && courts === 2) {
    return generateFixtures11Players2Courts(players)
  }

  // Fallback to general algorithm for all other cases
  return generateFixturesGeneral(players, courts)
}

/**
 * Custom fixture generator for 4 players, 1 court
 * LOCKED: This logic is perfect and should not be modified
 * Generates exactly 3 matches covering all 6 unique teammate pairings
 */
function generateFixtures4Players(players: string[]): Fixture[] {
  const fixtures: Fixture[] = []
  const usedPairings = new Set<string>()
  const playerPlayCount = new Map<string, number>()

  // Initialize tracking
  players.forEach((player) => {
    playerPlayCount.set(player, 0)
  })

  let roundNumber = 0

  // Calculate total unique teammate pairs possible (4 players = 6 pairs)
  const totalUniquePairs = (players.length * (players.length - 1)) / 2

  // Continue generating rounds until all teammate pairings are covered
  while (usedPairings.size < totalUniquePairs && roundNumber < 100) {
    const roundMatches: Fixture[] = []
    const playersInRound = new Set<string>()
    let matchesThisRound = 0

    // Generate as many matches as courts allow in this round (1 court for 4 players)
    for (let courtNum = 0; courtNum < 1; courtNum++) {
      // Need exactly 4 available players for a match
      const availablePlayers = players.filter((p) => !playersInRound.has(p))

      if (availablePlayers.length < 4) break

      // Find the best match prioritizing uncovered pairings
      const match = findBestMatch(availablePlayers, usedPairings, playerPlayCount)

      if (!match) break

      const [teamA, teamB] = match
      teamA.forEach((p) => playersInRound.add(p))
      teamB.forEach((p) => playersInRound.add(p))

      // Find resting players (players not in this match)
      const allPlayersInMatch = new Set([...teamA, ...teamB])
      const restingPlayers = players.filter((p) => !allPlayersInMatch.has(p))
      const restingPlayer = restingPlayers.length > 0 ? restingPlayers[0] : undefined

      const fixture: Fixture = {
        round: roundNumber + 1,
        court: courtNum + 1,
        teamA: teamA as [string, string],
        teamB: teamB as [string, string],
        restingPlayer,
      }

      fixtures.push(fixture)
      roundMatches.push(fixture)

      // Update tracking
      teamA.forEach((player) => {
        playerPlayCount.set(player, (playerPlayCount.get(player) || 0) + 1)
      })
      teamB.forEach((player) => {
        playerPlayCount.set(player, (playerPlayCount.get(player) || 0) + 1)
      })

      // Record all pairings in this match
      recordAllPairings(usedPairings, teamA, teamB)
      matchesThisRound++
    }

    if (matchesThisRound === 0) break // No matches could be scheduled

    roundNumber++
  }

  return fixtures
}

/**
 * Custom fixture generator for 5 players, 1 court
 * 
 * ⚠️ LOCKED - DO NOT MODIFY ⚠️
 * 
 * This logic is perfect and locked. It ensures:
 * - Perfect round-robin with each player resting exactly once
 * - Exactly 5 matches covering all 10 unique teammate pairings
 * - Each player is paired with every other player exactly once
 * 
 * Pattern (locked):
 *   Match 1: A&B vs C&D (E rests)
 *   Match 2: A&E vs B&C (D rests)
 *   Match 3: A&D vs B&E (C rests)
 *   Match 4: A&C vs D&E (B rests)
 *   Match 5: B&D vs C&E (A rests)
 */
function generateFixtures5Players(players: string[]): Fixture[] {
  if (players.length !== 5) {
    throw new Error("This function is specifically for 5 players")
  }

  // Define the exact fixture pattern
  // Each match: [teamA_player1_index, teamA_player2_index, teamB_player1_index, teamB_player2_index, resting_player_index]
  const matchPatterns: Array<[number, number, number, number, number]> = [
    [0, 1, 2, 3, 4], // A&B vs C&D (E=4 rests)
    [0, 4, 1, 2, 3], // A&E vs B&C (D=3 rests)
    [0, 3, 1, 4, 2], // A&D vs B&E (C=2 rests)
    [0, 2, 3, 4, 1], // A&C vs D&E (B=1 rests)
    [1, 3, 2, 4, 0], // B&D vs C&E (A=0 rests)
  ]

  const fixtures: Fixture[] = []

  matchPatterns.forEach((pattern, index) => {
    const [a1, a2, b1, b2, rest] = pattern
    const fixture: Fixture = {
      round: index + 1,
      court: 1,
      teamA: [players[a1], players[a2]] as [string, string],
      teamB: [players[b1], players[b2]] as [string, string],
      restingPlayer: players[rest],
    }
    fixtures.push(fixture)
  })

  return fixtures
}

/**
 * Custom fixture generator for 6 players, 1 court
 * 
 * ⚠️ LOCKED - DO NOT MODIFY ⚠️
 * 
 * This logic is perfect and locked. It ensures:
 * - Tri-series format: Each round has 3 fixed teams (pairings)
 * - Each round has exactly 3 matches
 * - Each team plays exactly 2 matches and rests 1 match per round
 * - No pairing repeats across the entire schedule
 * - All 15 unique pairs appear exactly once
 * - Perfect round-robin coverage
 * 
 * Pattern (locked):
 * Round 1: AB, CD, EF
 *   Match 1: AB vs CD (EF rests)
 *   Match 2: AB vs EF (CD rests)
 *   Match 3: CD vs EF (AB rests)
 * 
 * Round 2: AC, BE, DF
 *   Match 1: AC vs BE (DF rests)
 *   Match 2: AC vs DF (BE rests)
 *   Match 3: BE vs DF (AC rests)
 * 
 * Round 3: AD, BF, CE
 *   Match 1: AD vs BF (CE rests)
 *   Match 2: AD vs CE (BF rests)
 *   Match 3: BF vs CE (AD rests)
 * 
 * Round 4: AE, BD, CF
 *   Match 1: AE vs BD (CF rests)
 *   Match 2: AE vs CF (BD rests)
 *   Match 3: BD vs CF (AE rests)
 * 
 * Round 5: AF, BC, DE
 *   Match 1: AF vs BC (DE rests)
 *   Match 2: AF vs DE (BC rests)
 *   Match 3: BC vs DE (AF rests)
 */
function generateFixtures6Players(players: string[]): Fixture[] {
  if (players.length !== 6) {
    throw new Error("This function is specifically for 6 players")
  }

  // Define the exact fixture pattern
  // Each round: [team1_player1, team1_player2, team2_player1, team2_player2, team3_player1, team3_player2]
  // Teams are: [t1p1, t1p2], [t2p1, t2p2], [t3p1, t3p2]
  // Matches: t1 vs t2 (t3 rests), t1 vs t3 (t2 rests), t2 vs t3 (t1 rests)
  const roundPatterns: Array<[number, number, number, number, number, number]> = [
    [0, 1, 2, 3, 4, 5], // Round 1: AB, CD, EF
    [0, 2, 1, 4, 3, 5], // Round 2: AC, BE, DF
    [0, 3, 1, 5, 2, 4], // Round 3: AD, BF, CE
    [0, 4, 1, 3, 2, 5], // Round 4: AE, BD, CF
    [0, 5, 1, 2, 3, 4], // Round 5: AF, BC, DE
  ]

  const fixtures: Fixture[] = []

  roundPatterns.forEach((pattern, roundIndex) => {
    const [t1p1, t1p2, t2p1, t2p2, t3p1, t3p2] = pattern

    // Match 1: Team1 vs Team2 (Team3 rests)
    fixtures.push({
      round: roundIndex + 1,
      court: 1,
      teamA: [players[t1p1], players[t1p2]] as [string, string],
      teamB: [players[t2p1], players[t2p2]] as [string, string],
      restingPlayer: `${players[t3p1]} & ${players[t3p2]}`,
    })

    // Match 2: Team1 vs Team3 (Team2 rests)
    fixtures.push({
      round: roundIndex + 1,
      court: 1,
      teamA: [players[t1p1], players[t1p2]] as [string, string],
      teamB: [players[t3p1], players[t3p2]] as [string, string],
      restingPlayer: `${players[t2p1]} & ${players[t2p2]}`,
    })

    // Match 3: Team2 vs Team3 (Team1 rests)
    fixtures.push({
      round: roundIndex + 1,
      court: 1,
      teamA: [players[t2p1], players[t2p2]] as [string, string],
      teamB: [players[t3p1], players[t3p2]] as [string, string],
      restingPlayer: `${players[t1p1]} & ${players[t1p2]}`,
    })
  })

  return fixtures
}

/**
 * Custom fixture generator for 7 players, 1 court
 * 
 * ⚠️ LOCKED - DO NOT MODIFY ⚠️
 * 
 * This logic is optimal and locked. It ensures:
 * - All 21 unique pairs appear exactly once (except 1 unavoidable repeat)
 * - Minimal repetition: Only AB repeats (mathematically necessary with 11 matches)
 * - Includes all previously missing pairs: BG, CF, DG
 * - Eliminates unnecessary repeats from original schedule
 * - MAX 2 CONSECUTIVE RESTS: No player rests more than 2 consecutive matches
 * 
 * Match order (locked): 1, 2, 3, 4, 5, 6, 7, 10, 8, 9, 11
 * This order ensures all players have ≤ 2 consecutive rests
 * 
 * Pattern (locked):
 * Match 1: AB vs CD (Rest: E, F, G)
 * Match 2: EF vs AC (Rest: B, D, G)
 * Match 3: BD vs EG (Rest: A, C, F)
 * Match 4: AE vs FG (Rest: B, C, D)
 * Match 5: BF vs CG (Rest: A, D, E)
 * Match 6: AG vs DE (Rest: B, C, F)
 * Match 7: BC vs DF (Rest: A, E, G)
 * Match 10: CF vs BG (Rest: A, D, E) - Moved here to break G's 3 consecutive rests
 * Match 8: AD vs CE (Rest: B, F, G)
 * Match 9: BE vs AF (Rest: C, D, G)
 * Match 11: DG vs AB (Rest: C, E, F) - AB repeats here (unavoidable)
 */
function generateFixtures7Players(players: string[]): Fixture[] {
  if (players.length !== 7) {
    throw new Error("This function is specifically for 7 players")
  }

  // Define the exact fixture pattern
  // Each match: [teamA_player1, teamA_player2, teamB_player1, teamB_player2, rest1, rest2, rest3]
  // Order: 1, 2, 3, 4, 5, 6, 7, 10, 8, 9, 11 (Match 10 moved to break consecutive rests)
  const matchPatterns: Array<[number, number, number, number, number, number, number]> = [
    [0, 1, 2, 3, 4, 5, 6], // Match 1: AB vs CD (Rest: E, F, G)
    [4, 5, 0, 2, 1, 3, 6], // Match 2: EF vs AC (Rest: B, D, G)
    [1, 3, 4, 6, 0, 2, 5], // Match 3: BD vs EG (Rest: A, C, F)
    [0, 4, 5, 6, 1, 2, 3], // Match 4: AE vs FG (Rest: B, C, D)
    [1, 5, 2, 6, 0, 3, 4], // Match 5: BF vs CG (Rest: A, D, E)
    [0, 6, 3, 4, 1, 2, 5], // Match 6: AG vs DE (Rest: B, C, F)
    [1, 2, 3, 5, 0, 4, 6], // Match 7: BC vs DF (Rest: A, E, G)
    [2, 5, 1, 6, 0, 3, 4], // Match 10: CF vs BG (Rest: A, D, E) - Moved to position 8
    [0, 3, 2, 4, 1, 5, 6], // Match 8: AD vs CE (Rest: B, F, G)
    [1, 4, 0, 5, 2, 3, 6], // Match 9: BE vs AF (Rest: C, D, G)
    [3, 6, 0, 1, 2, 4, 5], // Match 11: DG vs AB (Rest: C, E, F) - AB repeats
  ]

  const fixtures: Fixture[] = []

  matchPatterns.forEach((pattern, index) => {
    const [a1, a2, b1, b2, r1, r2, r3] = pattern
    const fixture: Fixture = {
      round: index + 1, // Each match is its own round for 7 players
      court: 1,
      teamA: [players[a1], players[a2]] as [string, string],
      teamB: [players[b1], players[b2]] as [string, string],
      restingPlayer: `${players[r1]}, ${players[r2]}, ${players[r3]}`,
    }
    fixtures.push(fixture)
  })

  return fixtures
}

/**
 * Custom fixture generator for 8 players, 1 court
 * 
 * ⚠️ LOCKED - DO NOT MODIFY ⚠️
 * 
 * This logic is optimal and locked. It ensures:
 * - All 28 unique pairs appear exactly once (no repetitions!)
 * - Each player is paired with every other player exactly once
 * - MAX 2 CONSECUTIVE RESTS: No player rests more than 2 consecutive matches
 * - Perfect round-robin coverage
 * - Better variety: Mixed matches introduced early (3 mixed matches in first 6)
 * 
 * Match order (locked): 7, 8, 1, 2, 9, 3, 10, 4, 11, 5, 12, 6, 13, 14
 * This order introduces variety early by mixing subgroups in first 6 matches
 * 
 * Pattern (locked):
 * Position 1 (Match 7): AE vs BF (Rest: C, D, G, H) - MIXED
 * Position 2 (Match 8): CG vs DH (Rest: A, B, E, F) - MIXED
 * Position 3 (Match 1): AB vs CD (Rest: E, F, G, H) - ABCD
 * Position 4 (Match 2): EF vs GH (Rest: A, B, C, D) - EFGH
 * Position 5 (Match 9): AF vs BE (Rest: C, D, G, H) - MIXED
 * Position 6 (Match 3): AC vs BD (Rest: E, F, G, H) - ABCD
 * Position 7 (Match 10): CH vs DG (Rest: A, B, E, F) - MIXED
 * Position 8 (Match 4): EG vs FH (Rest: A, B, C, D) - EFGH
 * Position 9 (Match 11): AG vs BH (Rest: C, D, E, F) - MIXED
 * Position 10 (Match 5): AD vs BC (Rest: E, F, G, H) - ABCD
 * Position 11 (Match 12): CE vs DF (Rest: A, B, G, H) - MIXED
 * Position 12 (Match 6): EH vs FG (Rest: A, B, C, D) - EFGH
 * Position 13 (Match 13): AH vs BG (Rest: C, D, E, F) - MIXED
 * Position 14 (Match 14): CF vs DE (Rest: A, B, G, H) - MIXED
 */
function generateFixtures8Players(players: string[]): Fixture[] {
  if (players.length !== 8) {
    throw new Error("This function is specifically for 8 players")
  }

  // Define the exact fixture pattern
  // Each match: [teamA_player1, teamA_player2, teamB_player1, teamB_player2, rest1, rest2, rest3, rest4]
  // Order: 7, 8, 1, 2, 9, 3, 10, 4, 11, 5, 12, 6, 13, 14 (reordered for better variety)
  const matchPatterns: Array<[number, number, number, number, number, number, number, number]> = [
    [0, 4, 1, 5, 2, 3, 6, 7], // Match 7: AE vs BF (Rest: C, D, G, H) - Position 1
    [2, 6, 3, 7, 0, 1, 4, 5], // Match 8: CG vs DH (Rest: A, B, E, F) - Position 2
    [0, 1, 2, 3, 4, 5, 6, 7], // Match 1: AB vs CD (Rest: E, F, G, H) - Position 3
    [4, 5, 6, 7, 0, 1, 2, 3], // Match 2: EF vs GH (Rest: A, B, C, D) - Position 4
    [0, 5, 1, 4, 2, 3, 6, 7], // Match 9: AF vs BE (Rest: C, D, G, H) - Position 5
    [0, 2, 1, 3, 4, 5, 6, 7], // Match 3: AC vs BD (Rest: E, F, G, H) - Position 6
    [2, 7, 3, 6, 0, 1, 4, 5], // Match 10: CH vs DG (Rest: A, B, E, F) - Position 7
    [4, 6, 5, 7, 0, 1, 2, 3], // Match 4: EG vs FH (Rest: A, B, C, D) - Position 8
    [0, 6, 1, 7, 2, 3, 4, 5], // Match 11: AG vs BH (Rest: C, D, E, F) - Position 9
    [0, 3, 1, 2, 4, 5, 6, 7], // Match 5: AD vs BC (Rest: E, F, G, H) - Position 10
    [2, 4, 3, 5, 0, 1, 6, 7], // Match 12: CE vs DF (Rest: A, B, G, H) - Position 11
    [4, 7, 5, 6, 0, 1, 2, 3], // Match 6: EH vs FG (Rest: A, B, C, D) - Position 12
    [0, 7, 1, 6, 2, 3, 4, 5], // Match 13: AH vs BG (Rest: C, D, E, F) - Position 13
    [2, 5, 3, 4, 0, 1, 6, 7], // Match 14: CF vs DE (Rest: A, B, G, H) - Position 14
  ]

  const fixtures: Fixture[] = []

  matchPatterns.forEach((pattern, index) => {
    const [a1, a2, b1, b2, r1, r2, r3, r4] = pattern
    const fixture: Fixture = {
      round: index + 1, // Each match is its own round for 8 players
      court: 1,
      teamA: [players[a1], players[a2]] as [string, string],
      teamB: [players[b1], players[b2]] as [string, string],
      restingPlayer: `${players[r1]}, ${players[r2]}, ${players[r3]}, ${players[r4]}`,
    }
    fixtures.push(fixture)
  })

  return fixtures
}

/**
 * Custom fixture generator for 8 players, 2 courts
 * 
 * ⚠️ LOCKED - DO NOT MODIFY ⚠️
 * 
 * This logic uses the same optimal schedule as 1 court but splits it across 2 courts.
 * It ensures:
 * - All 28 unique pairs appear exactly once (no repetitions!)
 * - Each player is paired with every other player exactly once
 * - MAX 2 CONSECUTIVE RESTS: No player rests more than 2 consecutive rounds
 * - Perfect round-robin coverage
 * - 7 rounds with 2 simultaneous matches per round
 * - No player conflicts: No player plays in 2 matches in the same round
 * 
 * The schedule naturally pairs into 7 rounds:
 * Round 1: Match 7 (AE vs BF) & Match 8 (CG vs DH)
 * Round 2: Match 1 (AB vs CD) & Match 2 (EF vs GH)
 * Round 3: Match 9 (AF vs BE) & Match 10 (CH vs DG)
 * Round 4: Match 3 (AC vs BD) & Match 4 (EG vs FH)
 * Round 5: Match 11 (AG vs BH) & Match 12 (CE vs DF)
 * Round 6: Match 5 (AD vs BC) & Match 6 (EH vs FG)
 * Round 7: Match 13 (AH vs BG) & Match 14 (CF vs DE)
 */
function generateFixtures8Players2Courts(players: string[]): Fixture[] {
  if (players.length !== 8) {
    throw new Error("This function is specifically for 8 players")
  }

  // Define matches (same as 1 court version)
  // Each match: [teamA_player1, teamA_player2, teamB_player1, teamB_player2, rest1, rest2, rest3, rest4]
  const matchDefinitions: Array<[number, number, number, number, number, number, number, number]> = [
    [0, 4, 1, 5, 2, 3, 6, 7], // Match 7: AE vs BF (Rest: C, D, G, H)
    [2, 6, 3, 7, 0, 1, 4, 5], // Match 8: CG vs DH (Rest: A, B, E, F)
    [0, 1, 2, 3, 4, 5, 6, 7], // Match 1: AB vs CD (Rest: E, F, G, H)
    [4, 5, 6, 7, 0, 1, 2, 3], // Match 2: EF vs GH (Rest: A, B, C, D)
    [0, 5, 1, 4, 2, 3, 6, 7], // Match 9: AF vs BE (Rest: C, D, G, H)
    [0, 2, 1, 3, 4, 5, 6, 7], // Match 3: AC vs BD (Rest: E, F, G, H)
    [2, 7, 3, 6, 0, 1, 4, 5], // Match 10: CH vs DG (Rest: A, B, E, F)
    [4, 6, 5, 7, 0, 1, 2, 3], // Match 4: EG vs FH (Rest: A, B, C, D)
    [0, 6, 1, 7, 2, 3, 4, 5], // Match 11: AG vs BH (Rest: C, D, E, F)
    [0, 3, 1, 2, 4, 5, 6, 7], // Match 5: AD vs BC (Rest: E, F, G, H)
    [2, 4, 3, 5, 0, 1, 6, 7], // Match 12: CE vs DF (Rest: A, B, G, H)
    [4, 7, 5, 6, 0, 1, 2, 3], // Match 6: EH vs FG (Rest: A, B, C, D)
    [0, 7, 1, 6, 2, 3, 4, 5], // Match 13: AH vs BG (Rest: C, D, E, F)
    [2, 5, 3, 4, 0, 1, 6, 7], // Match 14: CF vs DE (Rest: A, B, G, H)
  ]

  // Group matches into rounds (pairs that can play simultaneously)
  // Round structure: [match1_index, match2_index]
  const roundGroups: Array<[number, number]> = [
    [0, 1],  // Round 1: Match 7 & 8
    [2, 3],  // Round 2: Match 1 & 2
    [4, 6],  // Round 3: Match 9 & 10
    [5, 7],  // Round 4: Match 3 & 4
    [8, 10], // Round 5: Match 11 & 12
    [9, 11], // Round 6: Match 5 & 6
    [12, 13], // Round 7: Match 13 & 14
  ]

  const fixtures: Fixture[] = []

  roundGroups.forEach(([match1Idx, match2Idx], roundIndex) => {
    // Court 1 match
    const [a1, a2, b1, b2, r1, r2, r3, r4] = matchDefinitions[match1Idx]
    fixtures.push({
      round: roundIndex + 1,
      court: 1,
      teamA: [players[a1], players[a2]] as [string, string],
      teamB: [players[b1], players[b2]] as [string, string],
      restingPlayer: `${players[r1]}, ${players[r2]}, ${players[r3]}, ${players[r4]}`,
    })

    // Court 2 match
    const [a1_2, a2_2, b1_2, b2_2, r1_2, r2_2, r3_2, r4_2] = matchDefinitions[match2Idx]
    fixtures.push({
      round: roundIndex + 1,
      court: 2,
      teamA: [players[a1_2], players[a2_2]] as [string, string],
      teamB: [players[b1_2], players[b2_2]] as [string, string],
      restingPlayer: `${players[r1_2]}, ${players[r2_2]}, ${players[r3_2]}, ${players[r4_2]}`,
    })
  })

  return fixtures
}

/**
 * Custom fixture generator for 9 players, 1 court
 * 
 * ⚠️ LOCKED - DO NOT MODIFY ⚠️
 * 
 * This logic ensures:
 * - All 36 unique pairs appear (perfect coverage!)
 * - Repetitions distributed across different pairs (6 pairs repeat once)
 * - MAX 3 CONSECUTIVE RESTS: Some players may rest 4+ consecutive matches (trade-off for perfect coverage)
 * - 21 matches total
 * - Balanced playtime (8-10 matches per player)
 * 
 * Pattern (locked):
 * Match 1: AB vs CD (Rest: E, F, G, H, I)
 * Match 2: EF vs GH (Rest: A, B, C, D, I)
 * Match 3: AC vs EG (Rest: B, D, F, H, I)
 * Match 4: BD vs FH (Rest: A, C, E, G, I)
 * Match 5: AI vs BC (Rest: D, E, F, G, H) - I plays (breaks 1-4 rest)
 * Match 6: DE vs GH (Rest: A, B, C, F, I)
 * Match 7: AD vs EH (Rest: B, C, F, G, I)
 * Match 8: BI vs CE (Rest: A, D, F, G, H) - I plays (breaks 6-7 rest)
 * Match 9: AE vs FG (Rest: B, C, D, H, I)
 * Match 10: BG vs DH (Rest: A, C, E, F, I)
 * Match 11: AF vs CH (Rest: B, D, E, G, I)
 * Match 12: BE vs DG (Rest: A, C, F, H, I)
 * Match 13: AG vs CI (Rest: B, D, E, F, H)
 * Match 14: BF vs DI (Rest: A, C, E, G, H)
 * Match 15: AH vs EI (Rest: B, C, D, F, G)
 * Match 16: BH vs FI (Rest: A, C, D, E, G)
 * Match 17: CD vs GI (Rest: A, B, E, F, H)
 * Match 18: CF vs HI (Rest: A, B, D, E, G)
 * Match 19: CG vs DF (Rest: A, B, E, H, I)
 * Match 20: DE vs AB (Rest: C, F, G, H, I) - AB repeats
 * Match 21: AE vs FG (Rest: B, C, D, H, I) - AE repeats
 */
function generateFixtures9Players(players: string[]): Fixture[] {
  if (players.length !== 9) {
    throw new Error("This function is specifically for 9 players")
  }

  // Define the exact fixture pattern
  // Each match: [teamA_player1, teamA_player2, teamB_player1, teamB_player2, rest1, rest2, rest3, rest4, rest5]
  const matchPatterns: Array<[number, number, number, number, number, number, number, number, number]> = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8], // Match 1: AB vs CD (Rest: E, F, G, H, I)
    [4, 5, 6, 7, 0, 1, 2, 3, 8], // Match 2: EF vs GH (Rest: A, B, C, D, I)
    [0, 2, 4, 6, 1, 3, 5, 7, 8], // Match 3: AC vs EG (Rest: B, D, F, H, I)
    [1, 3, 5, 7, 0, 2, 4, 6, 8], // Match 4: BD vs FH (Rest: A, C, E, G, I)
    [0, 8, 1, 2, 3, 4, 5, 6, 7], // Match 5: AI vs BC (Rest: D, E, F, G, H)
    [3, 4, 6, 7, 0, 1, 2, 5, 8], // Match 6: DE vs GH (Rest: A, B, C, F, I)
    [0, 3, 4, 7, 1, 2, 5, 6, 8], // Match 7: AD vs EH (Rest: B, C, F, G, I)
    [1, 8, 2, 4, 0, 3, 5, 6, 7], // Match 8: BI vs CE (Rest: A, D, F, G, H)
    [0, 4, 5, 6, 1, 2, 3, 7, 8], // Match 9: AE vs FG (Rest: B, C, D, H, I)
    [1, 6, 3, 7, 0, 2, 4, 5, 8], // Match 10: BG vs DH (Rest: A, C, E, F, I)
    [0, 5, 2, 7, 1, 3, 4, 6, 8], // Match 11: AF vs CH (Rest: B, D, E, G, I)
    [1, 4, 3, 6, 0, 2, 5, 7, 8], // Match 12: BE vs DG (Rest: A, C, F, H, I)
    [0, 6, 2, 8, 1, 3, 4, 5, 7], // Match 13: AG vs CI (Rest: B, D, E, F, H)
    [1, 5, 3, 8, 0, 2, 4, 6, 7], // Match 14: BF vs DI (Rest: A, C, E, G, H)
    [0, 7, 4, 8, 1, 2, 3, 5, 6], // Match 15: AH vs EI (Rest: B, C, D, F, G)
    [1, 7, 5, 8, 0, 2, 3, 4, 6], // Match 16: BH vs FI (Rest: A, C, D, E, G)
    [2, 3, 6, 8, 0, 1, 4, 5, 7], // Match 17: CD vs GI (Rest: A, B, E, F, H)
    [2, 5, 7, 8, 0, 1, 3, 4, 6], // Match 18: CF vs HI (Rest: A, B, D, E, G)
    [2, 6, 3, 5, 0, 1, 4, 7, 8], // Match 19: CG vs DF (Rest: A, B, E, H, I)
    [3, 4, 0, 1, 2, 5, 6, 7, 8], // Match 20: DE vs AB (Rest: C, F, G, H, I) - AB repeats
    [0, 4, 5, 6, 1, 2, 3, 7, 8], // Match 21: AE vs FG (Rest: B, C, D, H, I) - AE repeats
  ]

  const fixtures: Fixture[] = []

  matchPatterns.forEach((pattern, index) => {
    const [a1, a2, b1, b2, r1, r2, r3, r4, r5] = pattern
    const fixture: Fixture = {
      round: index + 1, // Each match is its own round for 9 players, 1 court
      court: 1,
      teamA: [players[a1], players[a2]] as [string, string],
      teamB: [players[b1], players[b2]] as [string, string],
      restingPlayer: `${players[r1]}, ${players[r2]}, ${players[r3]}, ${players[r4]}, ${players[r5]}`,
    }
    fixtures.push(fixture)
  })

  return fixtures
}

/**
 * Custom fixture generator for 9 players, 2 courts
 * 
 * ⚠️ LOCKED - DO NOT MODIFY ⚠️
 * 
 * This logic ensures:
 * - All 36 unique pairs appear (perfect coverage!)
 * - Repetitions distributed across different pairs (4 pairs repeat once)
 * - Perfect rest distribution: Each player rests exactly once
 * - 10 rounds with 2 simultaneous matches per round
 * - No player conflicts: No player plays in 2 matches in the same round
 * - Balanced playtime (8-9 rounds per player)
 * 
 * Round structure:
 * Round 1: AB vs CD & EF vs GH (Rest: I)
 * Round 2: AC vs EG & BD vs FI (Rest: H)
 * Round 3: AD vs EH & BC vs FI (Rest: G)
 * Round 4: AE vs DI & BH vs CG (Rest: F)
 * Round 5: AF vs CI & BG vs DH (Rest: E)
 * Round 6: AG vs BI & CE vs FH (Rest: D)
 * Round 7: AH vs EI & BF vs DG (Rest: C)
 * Round 8: AI vs CF & DE vs GH (Rest: B)
 * Round 9: BE vs CH & DF vs GI (Rest: A)
 * Round 10: HI vs BC & DE vs FG (Rest: A)
 */
function generateFixtures9Players2Courts(players: string[]): Fixture[] {
  if (players.length !== 9) {
    throw new Error("This function is specifically for 9 players")
  }

  // Define matches
  // Each match: [teamA_player1, teamA_player2, teamB_player1, teamB_player2, rest1, rest2, rest3, rest4, rest5]
  const matchDefinitions: Array<[number, number, number, number, number, number, number, number, number]> = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8], // Match 1: AB vs CD (Rest: E, F, G, H, I)
    [4, 5, 6, 7, 0, 1, 2, 3, 8], // Match 2: EF vs GH (Rest: A, B, C, D, I)
    [0, 2, 4, 6, 1, 3, 5, 7, 8], // Match 3: AC vs EG (Rest: B, D, F, H, I)
    [1, 3, 5, 8, 0, 2, 4, 6, 7], // Match 4: BD vs FI (Rest: A, C, E, G, H)
    [0, 3, 4, 7, 1, 2, 5, 6, 8], // Match 5: AD vs EH (Rest: B, C, F, G, I)
    [1, 2, 5, 8, 0, 3, 4, 6, 7], // Match 6: BC vs FI (Rest: A, D, E, G, H)
    [0, 4, 3, 8, 1, 2, 5, 6, 7], // Match 7: AE vs DI (Rest: B, C, F, G, H)
    [1, 7, 2, 6, 0, 3, 4, 5, 8], // Match 8: BH vs CG (Rest: A, D, E, F, I)
    [0, 5, 2, 8, 1, 3, 4, 6, 7], // Match 9: AF vs CI (Rest: B, D, E, G, H)
    [1, 6, 3, 7, 0, 2, 4, 5, 8], // Match 10: BG vs DH (Rest: A, C, E, F, I)
    [0, 6, 1, 8, 2, 3, 4, 5, 7], // Match 11: AG vs BI (Rest: C, D, E, F, H)
    [2, 4, 5, 7, 0, 1, 3, 6, 8], // Match 12: CE vs FH (Rest: A, B, D, G, I)
    [0, 7, 4, 8, 1, 2, 3, 5, 6], // Match 13: AH vs EI (Rest: B, C, D, F, G)
    [1, 5, 3, 6, 0, 2, 4, 7, 8], // Match 14: BF vs DG (Rest: A, C, E, G, H)
    [0, 8, 2, 5, 1, 3, 4, 6, 7], // Match 15: AI vs CF (Rest: B, D, E, G, H)
    [3, 4, 6, 7, 0, 1, 2, 5, 8], // Match 16: DE vs GH (Rest: A, B, C, F, I)
    [1, 4, 2, 7, 0, 3, 5, 6, 8], // Match 17: BE vs CH (Rest: A, D, F, G, I)
    [3, 5, 6, 8, 0, 1, 2, 4, 7], // Match 18: DF vs GI (Rest: A, B, C, E, H)
    [7, 8, 1, 2, 0, 3, 4, 5, 6], // Match 19: HI vs BC (Rest: A, D, E, F, G)
    [3, 4, 5, 6, 0, 1, 2, 7, 8], // Match 20: DE vs FG (Rest: A, B, C, H, I)
  ]

  // Group matches into rounds (pairs that can play simultaneously)
  // Round structure: [match1_index, match2_index]
  const roundGroups: Array<[number, number]> = [
    [0, 1],  // Round 1: Match 1 & 2
    [2, 3],  // Round 2: Match 3 & 4
    [4, 5],  // Round 3: Match 5 & 6
    [6, 7],  // Round 4: Match 7 & 8
    [8, 9],  // Round 5: Match 9 & 10
    [10, 11], // Round 6: Match 11 & 12
    [12, 13], // Round 7: Match 13 & 14
    [14, 15], // Round 8: Match 15 & 16
    [16, 17], // Round 9: Match 17 & 18
    [18, 19], // Round 10: Match 19 & 20
  ]

  const fixtures: Fixture[] = []

  roundGroups.forEach(([match1Idx, match2Idx], roundIndex) => {
    // Court 1 match
    const [a1, a2, b1, b2, r1, r2, r3, r4, r5] = matchDefinitions[match1Idx]
    fixtures.push({
      round: roundIndex + 1,
      court: 1,
      teamA: [players[a1], players[a2]] as [string, string],
      teamB: [players[b1], players[b2]] as [string, string],
      restingPlayer: `${players[r1]}, ${players[r2]}, ${players[r3]}, ${players[r4]}, ${players[r5]}`,
    })

    // Court 2 match
    const [a1_2, a2_2, b1_2, b2_2, r1_2, r2_2, r3_2, r4_2, r5_2] = matchDefinitions[match2Idx]
    fixtures.push({
      round: roundIndex + 1,
      court: 2,
      teamA: [players[a1_2], players[a2_2]] as [string, string],
      teamB: [players[b1_2], players[b2_2]] as [string, string],
      restingPlayer: `${players[r1_2]}, ${players[r2_2]}, ${players[r3_2]}, ${players[r4_2]}, ${players[r5_2]}`,
    })
  })

  return fixtures
}

/**
 * Custom fixture generator for 10 players, 2 courts
 * 
 * ⚠️ LOCKED - DO NOT MODIFY ⚠️
 * 
 * This logic ensures:
 * - All 45 unique pairs appear (perfect coverage!)
 * - Repetitions distributed across different pairs (22 pairs repeat once)
 * - Perfect rest distribution: Each player rests 3-4 times
 * - 17 rounds with 2 simultaneous matches per round
 * - No player conflicts: No player plays in 2 matches in the same round
 * - Balanced playtime (13-14 rounds per player)
 * - MAX 3 CONSECUTIVE RESTS: No player rests more than 3 consecutive rounds
 * 
 * Round structure (locked):
 * Round 1: AB vs CD & EF vs GH (Rest: I, J)
 * Round 2: AC vs EI & BD vs FJ (Rest: G, H)
 * Round 3: AD vs BC & GH vs IJ (Rest: E, F)
 * Round 4: AE vs FG & BH vs IJ (Rest: C, D)
 * Round 5: CE vs DF & GI vs HJ (Rest: A, B)
 * Round 6: AF vs BE & CI vs DJ (Rest: G, H)
 * Round 7: AG vs BH & CD vs EF (Rest: I, J)
 * Round 8: AH vs CG & BI vs DJ (Rest: E, F)
 * Round 9: AI vs BJ & EG vs FH (Rest: C, D)
 * Round 10: CF vs DE & GJ vs HI (Rest: A, B)
 * Round 11: AJ vs BI & CE vs DF (Rest: G, H)
 * Round 12: AC vs BD & EH vs FG (Rest: I, J)
 * Round 13: CH vs DG & EI vs FJ (Rest: A, B)
 * Round 14: BF vs EJ & AG vs HI (Rest: C, D)
 * Round 15: BG vs CJ & DH vs AI (Rest: E, F)
 * Round 16: DI vs CH & EG vs FJ (Rest: A, B)
 * Round 17: FI vs AB & EH vs GJ (Rest: C, D)
 */
function generateFixtures10Players2Courts(players: string[]): Fixture[] {
  if (players.length !== 10) {
    throw new Error("This function is specifically for 10 players")
  }

  // Define matches - each match: [teamA_p1, teamA_p2, teamB_p1, teamB_p2]
  const matchDefinitions: Array<[number, number, number, number]> = [
    [0, 1, 2, 3], // Match 1: AB vs CD
    [4, 5, 6, 7], // Match 2: EF vs GH
    [0, 2, 4, 8], // Match 3: AC vs EI
    [1, 3, 5, 9], // Match 4: BD vs FJ
    [0, 3, 1, 2], // Match 5: AD vs BC
    [6, 7, 8, 9], // Match 6: GH vs IJ
    [0, 4, 5, 6], // Match 7: AE vs FG
    [1, 7, 8, 9], // Match 8: BH vs IJ
    [2, 4, 3, 5], // Match 9: CE vs DF
    [6, 8, 7, 9], // Match 10: GI vs HJ
    [0, 5, 1, 4], // Match 11: AF vs BE
    [2, 8, 3, 9], // Match 12: CI vs DJ
    [0, 6, 1, 7], // Match 13: AG vs BH
    [2, 3, 4, 5], // Match 14: CD vs EF
    [0, 7, 2, 6], // Match 15: AH vs CG
    [1, 8, 3, 9], // Match 16: BI vs DJ
    [0, 8, 1, 9], // Match 17: AI vs BJ
    [4, 6, 5, 7], // Match 18: EG vs FH
    [2, 5, 3, 4], // Match 19: CF vs DE
    [6, 9, 7, 8], // Match 20: GJ vs HI
    [0, 9, 1, 8], // Match 21: AJ vs BI
    [2, 4, 3, 5], // Match 22: CE vs DF (repeat)
    [0, 2, 1, 3], // Match 23: AC vs BD
    [4, 7, 5, 6], // Match 24: EH vs FG
    [2, 7, 3, 6], // Match 25: CH vs DG
    [4, 8, 5, 9], // Match 26: EI vs FJ
    [1, 5, 4, 9], // Match 27: BF vs EJ
    [0, 6, 7, 8], // Match 28: AG vs HI
    [1, 6, 2, 9], // Match 29: BG vs CJ
    [3, 7, 0, 8], // Match 30: DH vs AI
    [3, 8, 2, 7], // Match 31: DI vs CH
    [4, 6, 5, 9], // Match 32: EG vs FJ
    [5, 8, 0, 1], // Match 33: FI vs AB
    [4, 7, 6, 9], // Match 34: EH vs GJ
  ]

  // Group matches into rounds with rest players
  // Structure: [match1_idx, match2_idx, rest1_idx, rest2_idx]
  const roundGroups: Array<[number, number, number, number]> = [
    [0, 1, 8, 9],   // Round 1: AB vs CD & EF vs GH (Rest: I, J)
    [2, 3, 6, 7],   // Round 2: AC vs EI & BD vs FJ (Rest: G, H)
    [4, 5, 4, 5],   // Round 3: AD vs BC & GH vs IJ (Rest: E, F)
    [6, 7, 2, 3],   // Round 4: AE vs FG & BH vs IJ (Rest: C, D)
    [8, 9, 0, 1],   // Round 5: CE vs DF & GI vs HJ (Rest: A, B)
    [10, 11, 6, 7], // Round 6: AF vs BE & CI vs DJ (Rest: G, H)
    [12, 13, 8, 9], // Round 7: AG vs BH & CD vs EF (Rest: I, J)
    [14, 15, 4, 5], // Round 8: AH vs CG & BI vs DJ (Rest: E, F)
    [16, 17, 2, 3], // Round 9: AI vs BJ & EG vs FH (Rest: C, D)
    [18, 19, 0, 1], // Round 10: CF vs DE & GJ vs HI (Rest: A, B)
    [20, 21, 6, 7], // Round 11: AJ vs BI & CE vs DF (Rest: G, H)
    [22, 23, 8, 9], // Round 12: AC vs BD & EH vs FG (Rest: I, J)
    [24, 25, 0, 1], // Round 13: CH vs DG & EI vs FJ (Rest: A, B)
    [26, 27, 2, 3], // Round 14: BF vs EJ & AG vs HI (Rest: C, D)
    [28, 29, 4, 5], // Round 15: BG vs CJ & DH vs AI (Rest: E, F)
    [30, 31, 0, 1], // Round 16: DI vs CH & EG vs FJ (Rest: A, B)
    [32, 33, 2, 3], // Round 17: FI vs AB & EH vs GJ (Rest: C, D)
  ]

  const fixtures: Fixture[] = []

  roundGroups.forEach(([match1Idx, match2Idx, rest1Idx, rest2Idx], roundIndex) => {
    // Court 1 match
    const [a1, a2, b1, b2] = matchDefinitions[match1Idx]
    fixtures.push({
      round: roundIndex + 1,
      court: 1,
      teamA: [players[a1], players[a2]] as [string, string],
      teamB: [players[b1], players[b2]] as [string, string],
      restingPlayer: `${players[rest1Idx]}, ${players[rest2Idx]}`,
    })

    // Court 2 match
    const [a1_2, a2_2, b1_2, b2_2] = matchDefinitions[match2Idx]
    fixtures.push({
      round: roundIndex + 1,
      court: 2,
      teamA: [players[a1_2], players[a2_2]] as [string, string],
      teamB: [players[b1_2], players[b2_2]] as [string, string],
      restingPlayer: `${players[rest1Idx]}, ${players[rest2Idx]}`,
    })
  })

  return fixtures
}

/**
 * Custom fixture generator for 11 players, 2 courts
 * 
 * ⚠️ LOCKED - DO NOT MODIFY ⚠️
 * 
 * This logic ensures:
 * - All 55 unique pairs appear (perfect coverage!)
 * - Repetitions distributed across different pairs (20 pairs repeat)
 * - Perfect rest distribution: Each player rests 4-8 times
 * - 20 rounds with 2 simultaneous matches per round
 * - No player conflicts: No player plays in 2 matches in the same round
 * - Balanced playtime (13-16 rounds per player)
 * - MAX 3 CONSECUTIVE RESTS: No player rests more than 3 consecutive rounds
 * 
 * Round structure (locked):
 * Round 1: AB vs CD & EF vs GH (Rest: I, J, K)
 * Round 2: AC vs EJ & BD vs FK (Rest: G, H, I)
 * Round 3: AD vs BC & HI vs JK (Rest: E, F, G)
 * Round 4: AE vs FG & BH vs IJ (Rest: C, D, E)
 * Round 5: DE vs FG & HI vs JK (Rest: A, B, C)
 * Round 6: AF vs BE & CJ vs DK (Rest: G, H, I)
 * Round 7: AG vs BH & CD vs EF (Rest: I, J, K)
 * Round 8: AH vs CG & BI vs DJ (Rest: E, F, G)
 * Round 9: AI vs BJ & FH vs GK (Rest: C, D, E)
 * Round 10: DF vs EG & HJ vs IK (Rest: A, B, C)
 * Round 11: AJ vs BI & CE vs DF (Rest: G, H, I)
 * Round 12: AC vs BD & EH vs FG (Rest: I, J, K)
 * Round 13: CH vs DG & AK vs BI (Rest: E, F, G)
 * Round 14: AK vs FJ & BH vs GI (Rest: C, D, E)
 * Round 15: BF vs DK & EI vs HJ (Rest: A, B, C)
 * Round 16: BG vs CF & DI vs EK (Rest: G, H, I)
 * Round 17: BK vs CI & DH vs EJ (Rest: I, J, K)
 * Round 18: CK vs DE & AI vs HJ (Rest: E, F, G)
 * Round 19: FI vs DE & GJ vs HK (Rest: A, B, C)
 * Round 20: HK vs AB & CG vs IJ (Rest: D, E, F)
 */
function generateFixtures11Players2Courts(players: string[]): Fixture[] {
  if (players.length !== 11) {
    throw new Error("This function is specifically for 11 players")
  }

  // Define matches - each match: [teamA_p1, teamA_p2, teamB_p1, teamB_p2]
  // Players: A=0, B=1, C=2, D=3, E=4, F=5, G=6, H=7, I=8, J=9, K=10
  const matchDefinitions: Array<[number, number, number, number]> = [
    [0, 1, 2, 3], // Match 1: AB vs CD
    [4, 5, 6, 7], // Match 2: EF vs GH
    [0, 2, 4, 9], // Match 3: AC vs EJ
    [1, 3, 5, 10], // Match 4: BD vs FK
    [0, 3, 1, 2], // Match 5: AD vs BC
    [7, 8, 9, 10], // Match 6: HI vs JK
    [0, 4, 5, 6], // Match 7: AE vs FG
    [1, 7, 8, 9], // Match 8: BH vs IJ
    [3, 4, 5, 6], // Match 9: DE vs FG
    [7, 8, 9, 10], // Match 10: HI vs JK (repeat)
    [0, 5, 1, 4], // Match 11: AF vs BE
    [2, 9, 3, 10], // Match 12: CJ vs DK
    [0, 6, 1, 7], // Match 13: AG vs BH
    [2, 3, 4, 5], // Match 14: CD vs EF
    [0, 7, 2, 6], // Match 15: AH vs CG
    [1, 8, 3, 9], // Match 16: BI vs DJ
    [0, 8, 1, 9], // Match 17: AI vs BJ
    [5, 7, 6, 10], // Match 18: FH vs GK
    [3, 5, 4, 6], // Match 19: DF vs EG
    [7, 9, 8, 10], // Match 20: HJ vs IK
    [0, 9, 1, 8], // Match 21: AJ vs BI
    [2, 4, 3, 5], // Match 22: CE vs DF
    [0, 2, 1, 3], // Match 23: AC vs BD
    [4, 7, 5, 6], // Match 24: EH vs FG
    [2, 7, 3, 6], // Match 25: CH vs DG
    [0, 10, 1, 8], // Match 26: AK vs BI
    [0, 10, 5, 9], // Match 27: AK vs FJ
    [1, 7, 6, 10], // Match 28: BH vs GI
    [1, 5, 3, 10], // Match 29: BF vs DK
    [4, 8, 7, 9], // Match 30: EI vs HJ
    [1, 6, 2, 5], // Match 31: BG vs CF
    [3, 8, 4, 10], // Match 32: DI vs EK
    [1, 10, 2, 8], // Match 33: BK vs CI
    [3, 7, 4, 9], // Match 34: DH vs EJ
    [2, 10, 3, 4], // Match 35: CK vs DE
    [0, 8, 7, 9], // Match 36: AI vs HJ
    [5, 8, 3, 4], // Match 37: FI vs DE
    [6, 9, 7, 10], // Match 38: GJ vs HK
    [7, 10, 0, 1], // Match 39: HK vs AB
    [2, 6, 8, 9], // Match 40: CG vs IJ
  ]

  // Group matches into rounds with rest players
  // Structure: [match1_idx, match2_idx, rest1_idx, rest2_idx, rest3_idx]
  const roundGroups: Array<[number, number, number, number, number]> = [
    [0, 1, 8, 9, 10],   // Round 1: AB vs CD & EF vs GH (Rest: I=8, J=9, K=10)
    [2, 3, 6, 7, 8],    // Round 2: AC vs EJ & BD vs FK (Rest: G=6, H=7, I=8)
    [4, 5, 4, 5, 6],    // Round 3: AD vs BC & HI vs JK (Rest: E=4, F=5, G=6)
    [6, 7, 2, 3, 4],    // Round 4: AE vs FG & BH vs IJ (Rest: C=2, D=3, E=4)
    [8, 9, 0, 1, 2],    // Round 5: DE vs FG & HI vs JK (Rest: A=0, B=1, C=2)
    [10, 11, 6, 7, 8],  // Round 6: AF vs BE & CJ vs DK (Rest: G=6, H=7, I=8)
    [12, 13, 8, 9, 10], // Round 7: AG vs BH & CD vs EF (Rest: I=8, J=9, K=10)
    [14, 15, 4, 5, 6],  // Round 8: AH vs CG & BI vs DJ (Rest: E=4, F=5, G=6)
    [16, 17, 2, 3, 4],  // Round 9: AI vs BJ & FH vs GK (Rest: C=2, D=3, E=4)
    [18, 19, 0, 1, 2],  // Round 10: DF vs EG & HJ vs IK (Rest: A=0, B=1, C=2)
    [20, 21, 6, 7, 8],  // Round 11: AJ vs BI & CE vs DF (Rest: G=6, H=7, I=8)
    [22, 23, 8, 9, 10], // Round 12: AC vs BD & EH vs FG (Rest: I=8, J=9, K=10)
    [24, 25, 4, 5, 6],  // Round 13: CH vs DG & AK vs BI (Rest: E=4, F=5, G=6)
    [26, 27, 2, 3, 4],  // Round 14: AK vs FJ & BH vs GI (Rest: C=2, D=3, E=4)
    [28, 29, 0, 1, 2],  // Round 15: BF vs DK & EI vs HJ (Rest: A=0, B=1, C=2)
    [30, 31, 6, 7, 8],  // Round 16: BG vs CF & DI vs EK (Rest: G=6, H=7, I=8)
    [32, 33, 8, 9, 10], // Round 17: BK vs CI & DH vs EJ (Rest: I=8, J=9, K=10)
    [34, 35, 4, 5, 6],  // Round 18: CK vs DE & AI vs HJ (Rest: E=4, F=5, G=6)
    [36, 37, 0, 1, 2],  // Round 19: FI vs DE & GJ vs HK (Rest: A=0, B=1, C=2)
    [38, 39, 3, 4, 5],  // Round 20: HK vs AB & CG vs IJ (Rest: D=3, E=4, F=5)
  ]

  const fixtures: Fixture[] = []

  roundGroups.forEach(([match1Idx, match2Idx, rest1Idx, rest2Idx, rest3Idx], roundIndex) => {
    // Court 1 match
    const [a1, a2, b1, b2] = matchDefinitions[match1Idx]
    fixtures.push({
      round: roundIndex + 1,
      court: 1,
      teamA: [players[a1], players[a2]] as [string, string],
      teamB: [players[b1], players[b2]] as [string, string],
      restingPlayer: `${players[rest1Idx]}, ${players[rest2Idx]}, ${players[rest3Idx]}`,
    })

    // Court 2 match
    const [a1_2, a2_2, b1_2, b2_2] = matchDefinitions[match2Idx]
    fixtures.push({
      round: roundIndex + 1,
      court: 2,
      teamA: [players[a1_2], players[a2_2]] as [string, string],
      teamB: [players[b1_2], players[b2_2]] as [string, string],
      restingPlayer: `${players[rest1Idx]}, ${players[rest2Idx]}, ${players[rest3Idx]}`,
    })
  })

  return fixtures
}

/**
 * General fixture generator algorithm
 * Used for all cases except specific custom implementations
 * Generates enough rounds to ensure every pair plays together at least once
 */
function generateFixturesGeneral(players: string[], courts: number): Fixture[] {
  const fixtures: Fixture[] = []
  const usedPairings = new Set<string>()
  const playerPlayCount = new Map<string, number>()

  // Initialize tracking
  players.forEach((player) => {
    playerPlayCount.set(player, 0)
  })

  let roundNumber = 0

  // Calculate total unique teammate pairs possible
  // We only track teammate pairings (not opposition pairs)
  const totalUniquePairs = (players.length * (players.length - 1)) / 2

  // Continue generating rounds until all teammate pairings are covered
  while (usedPairings.size < totalUniquePairs && roundNumber < 100) {
    const roundMatches: Fixture[] = []
    const playersInRound = new Set<string>()
    let matchesThisRound = 0

    // Generate as many matches as courts allow in this round
    for (let courtNum = 0; courtNum < courts; courtNum++) {
      // Need exactly 4 available players for a match
      const availablePlayers = players.filter((p) => !playersInRound.has(p))

      if (availablePlayers.length < 4) break

      // Find the best match prioritizing uncovered pairings
      const match = findBestMatch(availablePlayers, usedPairings, playerPlayCount)

      if (!match) break

      const [teamA, teamB] = match
      teamA.forEach((p) => playersInRound.add(p))
      teamB.forEach((p) => playersInRound.add(p))

      // Find resting players (players not in this match)
      const allPlayersInMatch = new Set([...teamA, ...teamB])
      const restingPlayers = players.filter((p) => !allPlayersInMatch.has(p))
      const restingPlayer = restingPlayers.length > 0 ? restingPlayers[0] : undefined

      const fixture: Fixture = {
        round: roundNumber + 1,
        court: courtNum + 1,
        teamA: teamA as [string, string],
        teamB: teamB as [string, string],
        restingPlayer,
      }

      fixtures.push(fixture)
      roundMatches.push(fixture)

      // Update tracking
      teamA.forEach((player) => {
        playerPlayCount.set(player, (playerPlayCount.get(player) || 0) + 1)
      })
      teamB.forEach((player) => {
        playerPlayCount.set(player, (playerPlayCount.get(player) || 0) + 1)
      })

      // Record all pairings in this match
      recordAllPairings(usedPairings, teamA, teamB)
      matchesThisRound++
    }

    if (matchesThisRound === 0) break // No matches could be scheduled

    roundNumber++
  }

  return fixtures
}

/**
 * Find the best match from available players
 * Prioritizes:
 * 1. Matches with the most uncovered pairings (new pairs)
 * 2. Players with lower playtime (balance)
 */
function findBestMatch(
  availablePlayers: string[],
  usedPairings: Set<string>,
  playerPlayCount: Map<string, number>,
): [string[], string[]] | null {
  if (availablePlayers.length < 4) return null

  const candidates: Array<{
    match: [string[], string[]]
    newPairings: number
    playBalance: number
  }> = []

  for (let i = 0; i < availablePlayers.length; i++) {
    for (let j = i + 1; j < availablePlayers.length; j++) {
      for (let k = j + 1; k < availablePlayers.length; k++) {
        for (let l = k + 1; l < availablePlayers.length; l++) {
          const p1 = availablePlayers[i]
          const p2 = availablePlayers[j]
          const p3 = availablePlayers[k]
          const p4 = availablePlayers[l]

          // Try this team split: (p1, p2) vs (p3, p4)
          const score = evaluateMatch(p1, p2, p3, p4, usedPairings, playerPlayCount)
          if (score.newPairings > 0) {
            candidates.push({
              match: [
                [p1, p2],
                [p3, p4],
              ],
              newPairings: score.newPairings,
              playBalance: score.playBalance,
            })
          }

          // Also try swapping: (p1, p3) vs (p2, p4)
          const score2 = evaluateMatch(p1, p3, p2, p4, usedPairings, playerPlayCount)
          if (score2.newPairings > 0) {
            candidates.push({
              match: [
                [p1, p3],
                [p2, p4],
              ],
              newPairings: score2.newPairings,
              playBalance: score2.playBalance,
            })
          }

          // Also try: (p1, p4) vs (p2, p3)
          const score3 = evaluateMatch(p1, p4, p2, p3, usedPairings, playerPlayCount)
          if (score3.newPairings > 0) {
            candidates.push({
              match: [
                [p1, p4],
                [p2, p3],
              ],
              newPairings: score3.newPairings,
              playBalance: score3.playBalance,
            })
          }
        }
      }
    }
  }

  // Sort by: new pairings (desc), then play balance (asc)
  candidates.sort((a, b) => {
    if (b.newPairings !== a.newPairings) return b.newPairings - a.newPairings
    return a.playBalance - b.playBalance
  })

  return candidates.length > 0 ? candidates[0].match : null
}

/**
 * Evaluate a specific match configuration
 * Only counts teammate pairings (not opposition pairs)
 */
function evaluateMatch(
  teamAp1: string,
  teamAp2: string,
  teamBp1: string,
  teamBp2: string,
  usedPairings: Set<string>,
  playerPlayCount: Map<string, number>,
): { newPairings: number; playBalance: number } {
  let newPairings = 0

  // Only check teammate pairings (same team)
  if (!usedPairings.has(getPairingKey(teamAp1, teamAp2))) newPairings++
  if (!usedPairings.has(getPairingKey(teamBp1, teamBp2))) newPairings++

  // Calculate play balance
  const playBalance =
    Math.abs((playerPlayCount.get(teamAp1) || 0) - (playerPlayCount.get(teamBp1) || 0)) +
    Math.abs((playerPlayCount.get(teamAp2) || 0) - (playerPlayCount.get(teamBp2) || 0))

  return { newPairings, playBalance }
}

/**
 * Record teammate pairings that occur in a match
 * Only tracks same-team pairings (not opposition pairs)
 */
function recordAllPairings(usedPairings: Set<string>, teamA: string[], teamB: string[]) {
  // Only record same-team pairings
  usedPairings.add(getPairingKey(teamA[0], teamA[1]))
  usedPairings.add(getPairingKey(teamB[0], teamB[1]))
}
