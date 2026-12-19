import {
  FPLTeam,
  FPLFixture,
  FotmobTeamStat,
  CalculatedFixtureFDR,
  TeamFDRSummary,
  FDRFilterOptions,
} from '../types';

/**
 * Standard FPL 1-5 FDR Color palette
 */
export function getFDRColorClass(rating: number): {
  bg: string;
  text: string;
  border: string;
  label: string;
} {
  const rounded = Math.min(5, Math.max(1, Math.round(rating)));
  switch (rounded) {
    case 1:
      return {
        bg: 'bg-[#1b4332]',
        text: 'text-white font-bold',
        border: 'border-[#141414]',
        label: 'Very Easy',
      };
    case 2:
      return {
        bg: 'bg-[#40916c]',
        text: 'text-white font-semibold',
        border: 'border-[#141414]',
        label: 'Easy',
      };
    case 3:
      return {
        bg: 'bg-[#d0cfcd]',
        text: 'text-[#141414] font-medium',
        border: 'border-[#141414]',
        label: 'Moderate',
      };
    case 4:
      return {
        bg: 'bg-[#fb8500]',
        text: 'text-[#141414] font-semibold',
        border: 'border-[#141414]',
        label: 'Hard',
      };
    case 5:
    default:
      return {
        bg: 'bg-[#b7094c]',
        text: 'text-white font-bold',
        border: 'border-[#141414]',
        label: 'Very Hard',
      };
  }
}

/**
 * Calculate fixture difficulty ratings for all teams based on FotMob xG & xGC
 */
export function calculateFDRSummaries(
  teams: FPLTeam[],
  fixtures: FPLFixture[],
  expectedGoals: Record<string, FotmobTeamStat>,
  expectedGoalsConceded: Record<string, FotmobTeamStat>,
  options: FDRFilterOptions
): TeamFDRSummary[] {
  const teamMap = new Map<number, FPLTeam>();
  const teamCodeToId = new Map<string, number>();

  teams.forEach((t) => {
    teamMap.set(t.id, t);
    teamCodeToId.set(t.short_name, t.id);
  });

  // Calculate league min & max xG / xGC per match for normalization
  const xgPerMatchList = Object.values(expectedGoals).map((s) => s.perMatch).filter((v) => v > 0);
  const xgcPerMatchList = Object.values(expectedGoalsConceded).map((s) => s.perMatch).filter((v) => v > 0);

  const minXG = xgPerMatchList.length ? Math.min(...xgPerMatchList) : 0.9;
  const maxXG = xgPerMatchList.length ? Math.max(...xgPerMatchList) : 2.2;

  const minXGC = xgcPerMatchList.length ? Math.min(...xgcPerMatchList) : 0.8;
  const maxXGC = xgcPerMatchList.length ? Math.max(...xgcPerMatchList) : 2.1;

  // Average league xG per match (~1.45)
  const avgLeagueXG = 1.45;

  function findFotmobStat(
    statsMap: Record<string, FotmobTeamStat>,
    team?: FPLTeam
  ): FotmobTeamStat | undefined {
    if (!team) return undefined;
    if (statsMap[team.short_name]) return statsMap[team.short_name];
    if (statsMap[team.name]) return statsMap[team.name];
    if (statsMap[String(team.id)]) return statsMap[String(team.id)];
    const nameLower = team.name.toLowerCase();
    const shortLower = team.short_name.toLowerCase();
    for (const [key, val] of Object.entries(statsMap)) {
      const kLower = key.toLowerCase();
      const valName = (val.teamName || '').toLowerCase();
      if (kLower === nameLower || kLower === shortLower || valName === nameLower || nameLower.includes(kLower) || kLower.includes(nameLower)) {
        return val;
      }
    }
    return undefined;
  }

  const summaries: TeamFDRSummary[] = teams.map((team) => {
    const teamXGStat = findFotmobStat(expectedGoals, team);
    const teamXGCStat = findFotmobStat(expectedGoalsConceded, team);

    const teamXGPerMatch = teamXGStat?.perMatch || 1.45;
    const teamXGCPerMatch = teamXGCStat?.perMatch || 1.45;

    // Filter team's fixtures
    const teamFixtures = fixtures.filter(
      (f) => f.team_h === team.id || f.team_a === team.id
    );

    const fixturesByGW: Record<number, CalculatedFixtureFDR[]> = {};

    teamFixtures.forEach((f) => {
      const gw = f.event;
      if (!gw) return;

      const isHome = f.team_h === team.id;
      const opponentId = isHome ? f.team_a : f.team_h;
      const opponent = teamMap.get(opponentId);
      const oppCode = opponent?.short_name || 'OPP';

      const oppXGStat = findFotmobStat(expectedGoals, opponent);
      const oppXGCStat = findFotmobStat(expectedGoalsConceded, opponent);

      const oppXGPerMatch = oppXGStat?.perMatch || 1.45;
      const oppXGCPerMatch = oppXGCStat?.perMatch || 1.45;

      // Home/Away Weighting Factor (default ~15% boost for home)
      const hw = options.homeAwayWeight || 0.15;
      const homeAttackFactor = isHome ? 1 + hw : 1 - hw;
      const homeDefFactor = isHome ? 1 - hw : 1 + hw;

      // 1. OFFENSIVE FDR (How hard is it for team to score against opponent)
      // Opponent's defensive strength = oppXGCPerMatch.
      // High opp XGC (concedes lots of goals) = Easy offensive fixture (FDR = 1).
      // Low opp XGC (solid defense) = Hard offensive fixture (FDR = 5).
      const oppDefStrength = oppXGCPerMatch * (isHome ? 1 + hw : 1 - hw); // Opponent concedes MORE goals when playing away (our team is home)
      let offRatio = (oppDefStrength - minXGC) / Math.max(0.1, maxXGC - minXGC);
      offRatio = Math.max(0, Math.min(1, offRatio));
      // Invert so high opp XGC = low FDR score (easiest)
      const offensiveFDR = 5 - offRatio * 4; // Scale 1.0 to 5.0

      // 2. DEFENSIVE FDR (How hard is it for team to keep a clean sheet against opponent)
      // Opponent's attacking strength = oppXGPerMatch.
      // High opp XG (creates lots of goals) = Hard defensive fixture (FDR = 5).
      // Low opp XG (weak attack) = Easy defensive fixture (FDR = 1).
      const oppAttStrength = oppXGPerMatch * (isHome ? 1 - hw : 1 + hw); // opp creates more at home
      let defRatio = (oppAttStrength - minXG) / Math.max(0.1, maxXG - minXG);
      defRatio = Math.max(0, Math.min(1, defRatio));
      const defensiveFDR = 1 + defRatio * 4; // Scale 1.0 to 5.0

      // 3. OVERALL FDR
      const overallFDR = (offensiveFDR + defensiveFDR) / 2;

      // Projected Goals calculation
      const projectedXGFor = Number(
        (teamXGPerMatch * (oppXGCPerMatch / avgLeagueXG) * homeAttackFactor).toFixed(2)
      );
      const projectedXGAgainst = Number(
        (teamXGCPerMatch * (oppXGPerMatch / avgLeagueXG) * homeDefFactor).toFixed(2)
      );

      const officialFDR = isHome ? f.team_h_difficulty : f.team_a_difficulty;

      const calcFixture: CalculatedFixtureFDR = {
        fixtureId: f.id,
        gameweek: gw,
        opponentId,
        opponentName: opponent?.name || 'Opponent',
        opponentShortName: oppCode,
        isHome,
        kickoffTime: f.kickoff_time,
        finished: f.finished,
        score:
          f.finished && f.team_h_score !== null && f.team_a_score !== null
            ? `${f.team_h_score} - ${f.team_a_score}`
            : undefined,
        opponentXGPerMatch: Number(oppXGPerMatch.toFixed(2)),
        opponentXGCPerMatch: Number(oppXGCPerMatch.toFixed(2)),
        offensiveFDR: Number(offensiveFDR.toFixed(2)),
        defensiveFDR: Number(defensiveFDR.toFixed(2)),
        overallFDR: Number(overallFDR.toFixed(2)),
        fplOfficialFDR: officialFDR || 3,
        projectedXGFor,
        projectedXGAgainst,
      };

      if (!fixturesByGW[gw]) {
        fixturesByGW[gw] = [];
      }
      fixturesByGW[gw].push(calcFixture);
    });

    // Compute averages and projected xG/xGC sums across selected GW window
    let offSum = 0;
    let defSum = 0;
    let overSum = 0;
    let fplSum = 0;
    let projXGSum = 0;
    let projXGCSum = 0;
    let count = 0;

    for (let gw = options.startGW; gw <= options.endGW; gw++) {
      const gFixtures = fixturesByGW[gw] || [];
      gFixtures.forEach((fx) => {
        offSum += fx.offensiveFDR;
        defSum += fx.defensiveFDR;
        overSum += fx.overallFDR;
        fplSum += fx.fplOfficialFDR;
        projXGSum += fx.projectedXGFor;
        projXGCSum += fx.projectedXGAgainst;
        count++;
      });
    }

    const avgOffensiveFDR = count > 0 ? Number((offSum / count).toFixed(2)) : 3;
    const avgDefensiveFDR = count > 0 ? Number((defSum / count).toFixed(2)) : 3;
    const avgOverallFDR = count > 0 ? Number((overSum / count).toFixed(2)) : 3;
    const avgFPLOfficialFDR = count > 0 ? Number((fplSum / count).toFixed(2)) : 3;
    const totalProjectedXG = Number(projXGSum.toFixed(2));
    const totalProjectedXGC = Number(projXGCSum.toFixed(2));
    const avgProjectedXG = count > 0 ? Number((projXGSum / count).toFixed(2)) : 0;
    const avgProjectedXGC = count > 0 ? Number((projXGCSum / count).toFixed(2)) : 0;

    return {
      team,
      fotmobXG: teamXGStat,
      fotmobXGC: teamXGCStat,
      fixtures: fixturesByGW,
      avgOffensiveFDR,
      avgDefensiveFDR,
      avgOverallFDR,
      avgFPLOfficialFDR,
      totalProjectedXG,
      totalProjectedXGC,
      avgProjectedXG,
      avgProjectedXGC,
    };
  });

  // Filtering Pipeline
  let filtered = summaries;

  // 1. Search Query Filter
  if (options.searchQuery && options.searchQuery.trim()) {
    const q = options.searchQuery.toLowerCase().trim();
    filtered = filtered.filter(
      (s) =>
        s.team.name.toLowerCase().includes(q) ||
        s.team.short_name.toLowerCase().includes(q)
    );
  }

  // 2. Max FDR Filter
  if (options.maxFDR !== undefined && !isNaN(options.maxFDR)) {
    filtered = filtered.filter((s) => {
      const activeFDR =
        options.viewMode === 'offensive'
          ? s.avgOffensiveFDR
          : options.viewMode === 'defensive'
          ? s.avgDefensiveFDR
          : s.avgOverallFDR;
      return activeFDR <= options.maxFDR!;
    });
  }

  // 3. Min Projected xG Filter
  if (options.minProjectedXG !== undefined && !isNaN(options.minProjectedXG)) {
    filtered = filtered.filter((s) => s.totalProjectedXG >= options.minProjectedXG!);
  }

  // 4. Max Projected xGC Filter
  if (options.maxProjectedXGC !== undefined && !isNaN(options.maxProjectedXGC)) {
    filtered = filtered.filter((s) => s.totalProjectedXGC <= options.maxProjectedXGC!);
  }

  // 5. Fixture Filter (DGWs, Home Games, No Blanks)
  if (options.fixtureFilter && options.fixtureFilter !== 'all') {
    filtered = filtered.filter((s) => {
      let homeCount = 0;
      let hasDGW = false;
      let hasBlank = false;

      for (let gw = options.startGW; gw <= options.endGW; gw++) {
        const gwFixtures = s.fixtures[gw] || [];
        if (gwFixtures.length === 0) hasBlank = true;
        if (gwFixtures.length > 1) hasDGW = true;
        gwFixtures.forEach((fx) => {
          if (fx.isHome) homeCount++;
        });
      }

      if (options.fixtureFilter === 'dgw') return hasDGW;
      if (options.fixtureFilter === 'min3home') return homeCount >= 3;
      if (options.fixtureFilter === 'noBlanks') return !hasBlank;
      return true;
    });
  }

  // 6. FotMob Season Rank Filter
  if (options.fotmobRankFilter && options.fotmobRankFilter !== 'all') {
    filtered = filtered.filter((s) => {
      if (options.fotmobRankFilter === 'top5attack') return (s.fotmobXG?.rank || 99) <= 5;
      if (options.fotmobRankFilter === 'top10attack') return (s.fotmobXG?.rank || 99) <= 10;
      if (options.fotmobRankFilter === 'top5defense') return (s.fotmobXGC?.rank || 99) <= 5;
      if (options.fotmobRankFilter === 'top10defense') return (s.fotmobXGC?.rank || 99) <= 10;
      return true;
    });
  }

  // Helper for GW-specific sorting
  const getGWDifficulty = (s: TeamFDRSummary, gwNum: number) => {
    const fxList = s.fixtures[gwNum] || [];
    if (fxList.length === 0) return 99; // Blank GW
    const sum = fxList.reduce((acc, fx) => {
      const val =
        options.viewMode === 'offensive'
          ? fx.offensiveFDR
          : options.viewMode === 'defensive'
          ? fx.defensiveFDR
          : fx.overallFDR;
      return acc + val;
    }, 0);
    return sum / fxList.length;
  };

  // Helper for counting home games
  const getHomeGamesInWindow = (s: TeamFDRSummary) => {
    let count = 0;
    for (let gw = options.startGW; gw <= options.endGW; gw++) {
      (s.fixtures[gw] || []).forEach((fx) => {
        if (fx.isHome) count++;
      });
    }
    return count;
  };

  // Helper for counting DGWs
  const getDGWsInWindow = (s: TeamFDRSummary) => {
    let count = 0;
    for (let gw = options.startGW; gw <= options.endGW; gw++) {
      if ((s.fixtures[gw] || []).length > 1) count++;
    }
    return count;
  };

  // Sort summaries
  filtered.sort((a, b) => {
    const isAsc = options.sortOrder === 'asc';

    if (typeof options.sortBy === 'string' && options.sortBy.startsWith('gw_')) {
      const gwNum = parseInt(options.sortBy.replace('gw_', ''), 10);
      const diffA = getGWDifficulty(a, gwNum);
      const diffB = getGWDifficulty(b, gwNum);
      return isAsc ? diffA - diffB : diffB - diffA;
    }

    switch (options.sortBy) {
      case 'offensive':
        return isAsc ? a.avgOffensiveFDR - b.avgOffensiveFDR : b.avgOffensiveFDR - a.avgOffensiveFDR;
      case 'defensive':
        return isAsc ? a.avgDefensiveFDR - b.avgDefensiveFDR : b.avgDefensiveFDR - a.avgDefensiveFDR;
      case 'overall':
        return isAsc ? a.avgOverallFDR - b.avgOverallFDR : b.avgOverallFDR - a.avgOverallFDR;
      case 'fplOfficial':
        return isAsc ? a.avgFPLOfficialFDR - b.avgFPLOfficialFDR : b.avgFPLOfficialFDR - a.avgFPLOfficialFDR;
      case 'fdrValueEdge': {
        const edgeA = a.avgFPLOfficialFDR - a.avgOverallFDR; // positive = easier than official
        const edgeB = b.avgFPLOfficialFDR - b.avgOverallFDR;
        return isAsc ? edgeB - edgeA : edgeA - edgeB;
      }
      case 'projectedXG':
        return isAsc ? b.totalProjectedXG - a.totalProjectedXG : a.totalProjectedXG - b.totalProjectedXG;
      case 'projectedXGC':
        return isAsc ? a.totalProjectedXGC - b.totalProjectedXGC : b.totalProjectedXGC - a.totalProjectedXGC;
      case 'netProjectedXG': {
        const netA = a.totalProjectedXG - a.totalProjectedXGC;
        const netB = b.totalProjectedXG - b.totalProjectedXGC;
        return isAsc ? netB - netA : netA - netB;
      }
      case 'avgProjectedXG':
        return isAsc ? b.avgProjectedXG - a.avgProjectedXG : a.avgProjectedXG - b.avgProjectedXG;
      case 'avgProjectedXGC':
        return isAsc ? a.avgProjectedXGC - b.avgProjectedXGC : b.avgProjectedXGC - a.avgProjectedXGC;
      case 'seasonXGPerMatch':
        return isAsc ? (b.fotmobXG?.perMatch || 0) - (a.fotmobXG?.perMatch || 0) : (a.fotmobXG?.perMatch || 0) - (b.fotmobXG?.perMatch || 0);
      case 'seasonXGCPerMatch':
        return isAsc ? (a.fotmobXGC?.perMatch || 0) - (b.fotmobXGC?.perMatch || 0) : (b.fotmobXGC?.perMatch || 0) - (a.fotmobXGC?.perMatch || 0);
      case 'seasonXGRank':
        return isAsc ? (a.fotmobXG?.rank || 99) - (b.fotmobXG?.rank || 99) : (b.fotmobXG?.rank || 99) - (a.fotmobXG?.rank || 99);
      case 'seasonXGCRank':
        return isAsc ? (a.fotmobXGC?.rank || 99) - (b.fotmobXGC?.rank || 99) : (b.fotmobXGC?.rank || 99) - (a.fotmobXGC?.rank || 99);
      case 'homeGamesCount':
        return isAsc ? getHomeGamesInWindow(b) - getHomeGamesInWindow(a) : getHomeGamesInWindow(a) - getHomeGamesInWindow(b);
      case 'doubleGWsCount':
        return isAsc ? getDGWsInWindow(b) - getDGWsInWindow(a) : getDGWsInWindow(a) - getDGWsInWindow(b);
      case 'name':
      default:
        return isAsc ? a.team.name.localeCompare(b.team.name) : b.team.name.localeCompare(a.team.name);
    }
  });

  return filtered;
}
