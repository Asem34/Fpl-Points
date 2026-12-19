import {
  FotmobAttacker,
  TeamFDRSummary,
  AttackerProjectionSummary,
  PlayerProjectedFixture,
  FDRFilterOptions,
  AttackerSortKey,
} from '../types';

/**
 * Normalizes and matches an attacker to their Premier League team FDR summary
 */
export function findTeamSummaryForAttacker(
  attacker: FotmobAttacker,
  teamSummaries: TeamFDRSummary[]
): TeamFDRSummary | undefined {
  // 0. Direct teamId match (exact for FotMob teams)
  if (attacker.teamId) {
    const byId = teamSummaries.find((s) => s.team.id === attacker.teamId);
    if (byId) return byId;
  }

  const code = (attacker.teamCode || '').toUpperCase().trim();
  const name = (attacker.teamName || '').toLowerCase().trim();

  // 1. Direct code match
  let found = teamSummaries.find((s) => s.team.short_name.toUpperCase() === code);
  if (found) return found;

  // 2. Direct team name match
  found = teamSummaries.find((s) => s.team.name.toLowerCase() === name);
  if (found) return found;

  // 3. Substring match
  found = teamSummaries.find((s) => {
    const sName = s.team.name.toLowerCase();
    const sShort = s.team.short_name.toLowerCase();
    return (
      name.includes(sShort) ||
      name.includes(sName) ||
      sName.includes(name) ||
      (name.includes('city') && sName.includes('city')) ||
      (name.includes('united') && sName.includes('united'))
    );
  });

  return found;
}

/**
 * Calculates complete Attacker projections:
 * - Links player FotMob xG + xA per 90 with team fixtures & projected goals in the selected GW window
 * - Generates comprehensive Attacker Rating (0-99)
 * - Generates Total and Per-Match Projected FPL Points
 */
export function calculateAttackerProjections(
  attackers: FotmobAttacker[],
  teamSummaries: TeamFDRSummary[],
  options: FDRFilterOptions
): AttackerProjectionSummary[] {
  const { startGW, endGW } = options;

  const results: AttackerProjectionSummary[] = [];

  for (const player of attackers) {
    const teamSummary = findTeamSummaryForAttacker(player, teamSummaries);
    const teamCode = teamSummary ? teamSummary.team.short_name : player.teamCode || 'PL';
    const teamName = teamSummary ? teamSummary.team.name : player.teamName;

    // Expected minutes per match based on FotMob record (clamped to realistic starting/sub range)
    const rawMinutesPerMatch = player.matchesPlayed > 0 ? player.minutesPlayed / player.matchesPlayed : 75;
    const expectedMinutesPerMatch = Math.min(90, Math.max(30, rawMinutesPerMatch));
    const minutesFactor = expectedMinutesPerMatch / 90;

    // Baseline team offensive statistics
    const seasonAvgXG = teamSummary?.fotmobXG?.perMatch || 1.5;
    const avgTeamProjectedXG = teamSummary?.avgProjectedXG || seasonAvgXG;
    const totalTeamProjectedXG = teamSummary?.totalProjectedXG || (seasonAvgXG * (endGW - startGW + 1));
    const avgOffensiveFDR = teamSummary?.avgOffensiveFDR || 3.0;

    // Window Fixture Multiplier: How much better or worse the team's upcoming schedule is vs normal
    const fixtureFactor = Math.max(0.55, Math.min(1.85, avgTeamProjectedXG / seasonAvgXG));

    // Compile match-by-match breakdown across the selected gameweek range
    const fixtureBreakdown: PlayerProjectedFixture[] = [];
    let totalProjectedXgXa = 0;
    let totalProjectedFPLPoints = 0;

    if (teamSummary) {
      for (let gw = startGW; gw <= endGW; gw++) {
        const gwFixtures = teamSummary.fixtures[gw] || [];
        for (const fx of gwFixtures) {
          // Fixture difficulty modifier
          const fxTeamXG = fx.projectedXGFor > 0 ? fx.projectedXGFor : avgTeamProjectedXG;
          const fxFactor = fxTeamXG / seasonAvgXG;

          // Projected individual xG + xA for this match
          const matchXgXa = player.xgXaPer90 * minutesFactor * fxFactor;

          // Projected FPL points for this match:
          // 1. Appearance points (2 pts for 60+ mins, scaled if sub)
          const appPts = expectedMinutesPerMatch >= 60 ? 2.0 : 1.0 + (expectedMinutesPerMatch / 60);
          // 2. Points from goals and assists (~3.8 pts per xG+xA return for attackers/midfielders)
          const returnPts = matchXgXa * 3.8;
          // 3. Bonus Point System (BPS) expected points (~0.65 bonus pts per return)
          const bonusPts = matchXgXa * 0.65;
          // 4. Minor clean sheet & foul deductions (net ~+0.12 pts)
          const miscBonus = 0.12;

          const matchFPLPoints = appPts + returnPts + bonusPts + miscBonus;

          fixtureBreakdown.push({
            gameweek: gw,
            opponentName: fx.opponentName,
            opponentShortName: fx.opponentShortName,
            isHome: fx.isHome,
            offensiveFDR: fx.offensiveFDR,
            projectedTeamXG: fxTeamXG,
            projectedXgXa: matchXgXa,
            projectedFPLPoints: matchFPLPoints,
          });

          totalProjectedXgXa += matchXgXa;
          totalProjectedFPLPoints += matchFPLPoints;
        }
      }
    } else {
      // Default estimate if team has no mapped fixture schedule
      const simulatedMatches = Math.max(1, endGW - startGW + 1);
      const matchXgXa = player.xgXaPer90 * minutesFactor * fixtureFactor;
      const matchFPL = (2.0 * minutesFactor) + (4.45 * matchXgXa) + 0.12;
      totalProjectedXgXa = matchXgXa * simulatedMatches;
      totalProjectedFPLPoints = matchFPL * simulatedMatches;
    }

    const matchesInWindow = fixtureBreakdown.length > 0 ? fixtureBreakdown.length : (endGW - startGW + 1);
    const projectedPointsPerMatch = matchesInWindow > 0 ? totalProjectedFPLPoints / matchesInWindow : 0;

    // Attacker Rating calculation (0 to 99 composite scale):
    // 1. FotMob individual underlying metric quality (45% weight):
    //    An xG+xA/90 of 1.10+ represents absolute world-class ceiling (Haaland, Salah, Saka)
    const xgScore = Math.min(45, (player.xgXaPer90 / 1.05) * 45);

    // 2. Team schedule & projected goals quality (35% weight):
    //    A team projected at 2.3+ xG/match yields maximum fixture boost
    const fixtureScore = Math.min(35, (avgTeamProjectedXG / 2.35) * 35);

    // 3. Minutes security & starting stability (20% weight):
    //    Full 90-minute starters get 20/20, 60-minute players get ~13.3/20
    const minsScore = Math.min(20, (expectedMinutesPerMatch / 90) * 20);

    const rawRating = Math.round(xgScore + fixtureScore + minsScore);
    const rating = Math.min(99, Math.max(25, rawRating));

    let ratingTier: 'ELITE' | 'EXCELLENT' | 'GOOD' | 'FAIR' | 'RISKY' = 'GOOD';
    if (rating >= 90) ratingTier = 'ELITE';
    else if (rating >= 80) ratingTier = 'EXCELLENT';
    else if (rating >= 70) ratingTier = 'GOOD';
    else if (rating >= 60) ratingTier = 'FAIR';
    else ratingTier = 'RISKY';

    results.push({
      player,
      teamSummary,
      teamCode,
      teamName,
      xgXaPer90: player.xgXaPer90,
      goalsAssistsPer90: player.goalsAssistsPer90,
      expectedMinutesPerMatch,
      matchesInWindow,
      totalTeamProjectedXG,
      avgTeamProjectedXG,
      avgOffensiveFDR,
      fixtureFactor,
      rating,
      ratingTier,
      totalProjectedXgXa,
      totalProjectedFPLPoints,
      projectedPointsPerMatch,
      fixtureBreakdown,
    });
  }

  // Filter based on user preferences
  const query = options.searchQuery?.trim().toLowerCase();
  const minMins = options.attackerMinMinutes || 0;
  const teamFilter = options.attackerTeamFilter?.trim().toUpperCase();
  const tierFilter = options.attackerTierFilter || 'all';

  const filtered = results.filter((item) => {
    // Search query
    if (query) {
      const matchName = item.player.name.toLowerCase().includes(query);
      const matchTeam = item.teamName.toLowerCase().includes(query) || item.teamCode.toLowerCase().includes(query);
      const matchCountry = (item.player.countryCode || '').toLowerCase().includes(query);
      if (!matchName && !matchTeam && !matchCountry) return false;
    }

    // Min minutes played
    if (minMins > 0 && item.player.minutesPlayed < minMins) {
      return false;
    }

    // Team filter
    if (teamFilter && teamFilter !== 'ALL' && item.teamCode.toUpperCase() !== teamFilter) {
      return false;
    }

    // Tier filter
    if (tierFilter !== 'all') {
      if (tierFilter === 'elite' && item.ratingTier !== 'ELITE') return false;
      if (tierFilter === 'excellent' && !['ELITE', 'EXCELLENT'].includes(item.ratingTier)) return false;
      if (tierFilter === 'good' && !['ELITE', 'EXCELLENT', 'GOOD'].includes(item.ratingTier)) return false;
    }

    return true;
  });

  // Sort based on chosen key and order
  const sortKey: AttackerSortKey = options.attackerSortBy || 'rating';
  const sortOrder = options.attackerSortOrder || 'desc';
  const mult = sortOrder === 'desc' ? -1 : 1;

  filtered.sort((a, b) => {
    let diff = 0;
    switch (sortKey) {
      case 'rating':
        diff = a.rating - b.rating;
        break;
      case 'projPoints':
        diff = a.totalProjectedFPLPoints - b.totalProjectedFPLPoints;
        break;
      case 'projPointsPerMatch':
        diff = a.projectedPointsPerMatch - b.projectedPointsPerMatch;
        break;
      case 'xgXaPer90':
        diff = a.xgXaPer90 - b.xgXaPer90;
        break;
      case 'totalProjXgXa':
        diff = a.totalProjectedXgXa - b.totalProjectedXgXa;
        break;
      case 'teamProjXG':
        diff = a.totalTeamProjectedXG - b.totalTeamProjectedXG;
        break;
      case 'minutesPlayed':
        diff = a.player.minutesPlayed - b.player.minutesPlayed;
        break;
      case 'matchesPlayed':
        diff = a.player.matchesPlayed - b.player.matchesPlayed;
        break;
      case 'name':
        return mult * a.player.name.localeCompare(b.player.name);
      default:
        diff = a.rating - b.rating;
    }
    if (diff !== 0) return mult * diff;
    // Tie breaker: xG+xA per 90
    return -1 * (a.xgXaPer90 - b.xgXaPer90);
  });

  return filtered;
}
