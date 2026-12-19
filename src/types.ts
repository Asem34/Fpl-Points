export interface FotmobTeamStat {
  teamId: number;
  teamName: string;
  shortName: string;
  statValue: number; // e.g. 54.2 xG or 32.1 xGC
  matchesPlayed: number;
  perMatch: number; // statValue / matchesPlayed
  rank: number;
}

export interface FotmobStatsResponse {
  seasonId: string;
  leagueId: number;
  lastUpdated: string;
  source: 'live' | 'fallback';
  expectedGoals: Record<string, FotmobTeamStat>; // key: team name or short name
  expectedGoalsConceded: Record<string, FotmobTeamStat>;
}

export interface FPLTeam {
  id: number;
  name: string;
  short_name: string;
  code: number;
  strength: number;
  strength_overall_home: number;
  strength_overall_away: number;
  strength_attack_home: number;
  strength_attack_away: number;
  strength_defence_home: number;
  strength_defence_away: number;
}

export interface FPLEvent {
  id: number;
  name: string;
  deadline_time: string;
  is_previous: boolean;
  is_current: boolean;
  is_next: boolean;
  finished: boolean;
}

export interface FPLFixture {
  id: number;
  event: number | null;
  team_h: number;
  team_a: number;
  team_h_difficulty: number;
  team_a_difficulty: number;
  finished: boolean;
  kickoff_time: string;
  team_h_score?: number | null;
  team_a_score?: number | null;
}

export interface CalculatedFixtureFDR {
  fixtureId: number;
  gameweek: number;
  opponentId: number;
  opponentName: string;
  opponentShortName: string;
  isHome: boolean;
  kickoffTime: string;
  finished: boolean;
  score?: string;
  
  // Opponent stats
  opponentXGPerMatch: number;
  opponentXGCPerMatch: number;

  // FDR Scores (1.0 to 5.0 continuous, mapped to 1-5 integer bands)
  offensiveFDR: number; // 1 = Easiest, 5 = Hardest
  defensiveFDR: number; // 1 = Easiest, 5 = Hardest
  overallFDR: number;   // 1 = Easiest, 5 = Hardest
  fplOfficialFDR: number; // FPL official 1-5 rating

  // Expected goals estimate for this fixture
  projectedXGFor: number;
  projectedXGAgainst: number;
}

export interface TeamFDRSummary {
  team: FPLTeam;
  fotmobXG?: FotmobTeamStat;
  fotmobXGC?: FotmobTeamStat;
  fixtures: Record<number, CalculatedFixtureFDR[]>; // key: gameweek number
  avgOffensiveFDR: number; // for active lookahead window
  avgDefensiveFDR: number;
  avgOverallFDR: number;
  avgFPLOfficialFDR: number;
  totalProjectedXG: number;
  totalProjectedXGC: number;
  avgProjectedXG: number;
  avgProjectedXGC: number;
}

export type TournamentMode = 'fpl' | 'ucl';

export interface FotmobAttacker {
  id: number;
  name: string;
  teamName: string;
  teamCode: string;
  teamId?: number;
  teamColor?: string;
  xgXaPer90: number; // StatValue (xG + xA per 90)
  goalsAssistsPer90: number; // SubStatValue
  minutesPlayed: number;
  matchesPlayed: number;
  rank: number;
  countryCode?: string;
  positions?: number[];
}

export interface FotmobAttackersResponse {
  players: FotmobAttacker[];
  source: 'live' | 'fallback';
  lastUpdated: string;
  statName: string;
  url?: string;
}

export interface PlayerProjectedFixture {
  gameweek: number;
  opponentName: string;
  opponentShortName: string;
  isHome: boolean;
  offensiveFDR: number;
  projectedTeamXG: number;
  projectedXgXa: number;
  projectedFPLPoints: number;
}

export interface AttackerProjectionSummary {
  player: FotmobAttacker;
  teamSummary?: TeamFDRSummary;
  teamCode: string;
  teamName: string;
  xgXaPer90: number;
  goalsAssistsPer90: number;
  expectedMinutesPerMatch: number;
  matchesInWindow: number;
  totalTeamProjectedXG: number;
  avgTeamProjectedXG: number;
  avgOffensiveFDR: number;
  fixtureFactor: number;
  
  // Calculations requested by user:
  rating: number; // 0 to 99 composite attacker rating
  ratingTier: 'ELITE' | 'EXCELLENT' | 'GOOD' | 'FAIR' | 'RISKY';
  totalProjectedXgXa: number; // expected returns in window
  totalProjectedFPLPoints: number; // total projected FPL points in window
  projectedPointsPerMatch: number; // projected points per match
  
  fixtureBreakdown: PlayerProjectedFixture[];
}

export type AttackerSortKey =
  | 'rating'
  | 'projPoints'
  | 'projPointsPerMatch'
  | 'xgXaPer90'
  | 'totalProjXgXa'
  | 'teamProjXG'
  | 'minutesPlayed'
  | 'matchesPlayed'
  | 'name';

export type FDRSortKey =
  | 'offensive'
  | 'defensive'
  | 'overall'
  | 'fplOfficial'
  | 'fdrValueEdge'
  | 'projectedXG'
  | 'projectedXGC'
  | 'netProjectedXG'
  | 'avgProjectedXG'
  | 'avgProjectedXGC'
  | 'seasonXGPerMatch'
  | 'seasonXGCPerMatch'
  | 'seasonXGRank'
  | 'seasonXGCRank'
  | 'homeGamesCount'
  | 'doubleGWsCount'
  | 'name'
  | `gw_${number}`;

export type FixtureTypeFilter = 'all' | 'dgw' | 'min3home' | 'noBlanks';
export type FotmobRankFilter = 'all' | 'top5attack' | 'top10attack' | 'top5defense' | 'top10defense';

export type ViewMode = 'offensive' | 'defensive' | 'overall' | 'comparison' | 'attackers';

export interface FDRFilterOptions {
  tournamentMode?: TournamentMode;
  startGW: number;
  endGW: number;
  viewMode: ViewMode;
  sortBy: FDRSortKey;
  sortOrder: 'asc' | 'desc';
  searchQuery: string;
  homeAwayWeight: number; // 0 to 0.3 factor (default 0.15 for 15% home/away adjustment)
  
  // Advanced Team Filters
  maxFDR?: number; // Filter teams with avg FDR <= maxFDR
  minProjectedXG?: number; // Filter teams with total projected xG >= min
  maxProjectedXGC?: number; // Filter teams with total projected xGC <= max
  fixtureFilter?: FixtureTypeFilter;
  fotmobRankFilter?: FotmobRankFilter;

  // Attacker Filters & Sorting
  attackerSortBy?: AttackerSortKey;
  attackerSortOrder?: 'asc' | 'desc';
  attackerMinMinutes?: number;
  attackerTeamFilter?: string;
  attackerTierFilter?: 'all' | 'elite' | 'excellent' | 'good';
}
