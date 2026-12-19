import React, { useState, useMemo } from 'react';
import {
  FotmobAttacker,
  TeamFDRSummary,
  FDRFilterOptions,
  AttackerProjectionSummary,
  AttackerSortKey,
} from '../types';
import { calculateAttackerProjections } from '../utils/attackerCalculator';
import { getFDRColorClass } from '../utils/fdrCalculator';
import { AttackerDetailModal } from './AttackerDetailModal';
import {
  Flame,
  Search,
  Filter,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  Info,
  Calendar,
  ExternalLink,
  Award,
  Sparkles,
  TrendingUp,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';

interface BestAttackersSectionProps {
  attackers: FotmobAttacker[];
  teamSummaries: TeamFDRSummary[];
  options: FDRFilterOptions;
  setOptions: React.Dispatch<React.SetStateAction<FDRFilterOptions>>;
  currentGameweek: number;
}

export const BestAttackersSection: React.FC<BestAttackersSectionProps> = ({
  attackers,
  teamSummaries,
  options,
  setOptions,
  currentGameweek,
}) => {
  const [viewStyle, setViewStyle] = useState<'table' | 'grid'>('table');
  const [selectedPlayer, setSelectedPlayer] = useState<AttackerProjectionSummary | null>(null);

  const isUcl = options.tournamentMode === 'ucl';
  const roundLabel = isUcl ? 'MD' : 'GW';
  const fantasyLabel = isUcl ? 'UCL Fantasy' : 'FPL';
  const maxRounds = isUcl ? 8 : 38;
  const fotmobStatsUrl = isUcl
    ? 'https://www.fotmob.com/leagues/42/stats/season/47760/players/_expected_goals_and_expected_assists_per_90'
    : 'https://www.fotmob.com/leagues/47/stats/season/36781/players/_expected_goals_and_expected_assists_per_90/premier-league-players';

  // Calculate projections for all attackers based on current options and team FDR data
  const projections: AttackerProjectionSummary[] = useMemo(() => {
    return calculateAttackerProjections(attackers, teamSummaries, options);
  }, [attackers, teamSummaries, options]);

  // Top 3 Podium Highlights
  const topPodium = useMemo(() => {
    if (projections.length < 3) return projections.slice(0, 3);
    const sortedByRating = [...projections].sort((a, b) => b.rating - a.rating);
    const top1 = sortedByRating[0];
    const topPoints = [...projections].sort((a, b) => b.totalProjectedFPLPoints - a.totalProjectedFPLPoints)[0];
    const topFixtures = [...projections].sort((a, b) => b.fixtureFactor - a.fixtureFactor)[0];
    return [top1, topPoints, topFixtures].filter(
      (item, idx, arr) => arr.findIndex((x) => x.player.id === item.player.id) === idx
    );
  }, [projections]);

  // List of all unique teams for dropdown filter
  const uniqueTeams = useMemo(() => {
    const teams = new Set<string>();
    attackers.forEach((p) => {
      if (p.teamCode) teams.add(p.teamCode.toUpperCase());
    });
    return Array.from(teams).sort();
  }, [attackers]);

  const handleSort = (sortKey: AttackerSortKey) => {
    setOptions((prev) => {
      if (prev.attackerSortBy === sortKey) {
        return {
          ...prev,
          attackerSortOrder: prev.attackerSortOrder === 'asc' ? 'desc' : 'asc',
        };
      }
      return {
        ...prev,
        attackerSortBy: sortKey,
        attackerSortOrder: 'desc',
      };
    });
  };

  const tierColors: Record<string, string> = {
    ELITE: 'bg-[#1b4332] text-[#E4E3E0] border-[#1b4332]',
    EXCELLENT: 'bg-[#2d6a4f] text-[#E4E3E0] border-[#2d6a4f]',
    GOOD: 'bg-[#141414] text-[#E4E3E0] border-[#141414]',
    FAIR: 'bg-[#fb8500] text-[#141414] border-[#fb8500]',
    RISKY: 'bg-[#b7094c] text-[#E4E3E0] border-[#b7094c]',
  };

  return (
    <div className="space-y-6 font-mono">
      
      {/* Top Section Header & Mathematical Model Formula Card */}
      <div className="bg-[#D0CFCD] border-2 border-[#141414] p-4 sm:p-5 shadow-[4px_4px_0px_0px_#141414]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-[#141414] text-[#E4E3E0] border border-[#141414]">
                <Flame className="w-5 h-5 text-[#fb8500]" />
              </span>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#141414]">
                {isUcl ? 'UCL Best Attackers Model' : 'Best Attackers Model'}
              </h2>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold bg-[#141414] text-[#E4E3E0] uppercase">
                {isUcl ? 'FotMob UCL xG + xA /90' : 'FotMob xG + xA /90'} • {roundLabel}{options.startGW}–{roundLabel}{options.endGW}
              </span>
            </div>
            <p className="text-xs text-[#141414]/80 mt-1 max-w-2xl leading-relaxed">
              Combines official FotMob <strong>xG + xA per 90</strong> player statistics with upcoming team fixture schedules and projected team goals to rate the deadliest attackers and project their {fantasyLabel} points.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 bg-[#E4E3E0] border border-[#141414] text-xs font-bold text-[#141414] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Looking Ahead: {roundLabel}{options.startGW} to {roundLabel}{options.endGW} ({options.endGW - options.startGW + 1} {isUcl ? 'Matchdays' : 'GWs'})</span>
            </div>
            <a
              href={fotmobStatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-transparent hover:bg-[#141414] hover:text-[#E4E3E0] border border-[#141414] text-xs font-bold transition flex items-center gap-1.5"
            >
              <span>FotMob {isUcl ? 'UCL Stats' : 'PL Stats'}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Model Transparency Formula Strip */}
        <div className="mt-4 pt-3 border-t border-[#141414]/20 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-[#E4E3E0] border border-[#141414] p-2.5">
            <div className="text-[10px] uppercase font-bold text-[#141414]/70 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#141414]" />
              1. Individual Quality
            </div>
            <div className="text-xs font-bold text-[#141414] mt-0.5">
              FotMob xG + xA / 90 (45% Weight)
            </div>
            <div className="text-[10px] text-[#141414]/70 mt-0.5">
              Measures underlying chance creation and shooting threat per 90 minutes.
            </div>
          </div>

          <div className="bg-[#E4E3E0] border border-[#141414] p-2.5">
            <div className="text-[10px] uppercase font-bold text-[#141414]/70 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-[#1b4332]" />
              2. Fixture Multiplier
            </div>
            <div className="text-xs font-bold text-[#141414] mt-0.5">
              Team Proj Goals / Match (35% Weight)
            </div>
            <div className="text-[10px] text-[#141414]/70 mt-0.5">
              Scales up/down against opponent expected goals conceded (xGC).
            </div>
          </div>

          <div className="bg-[#E4E3E0] border border-[#141414] p-2.5">
            <div className="text-[10px] uppercase font-bold text-[#141414]/70 flex items-center gap-1">
              <Award className="w-3 h-3 text-[#b7094c]" />
              3. {fantasyLabel} Point Translation
            </div>
            <div className="text-xs font-bold text-[#141414] mt-0.5">
              Appearance + Returns + Bonus
            </div>
            <div className="text-[10px] text-[#141414]/70 mt-0.5">
              2 pts for 60+ mins + 3.8 pts/return + 0.65 BPS bonus points.
            </div>
          </div>
        </div>
      </div>

      {/* Spotlight Cards (Top 3 Attackers Podium) */}
      {topPodium.length > 0 && !options.searchQuery && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topPodium.map((summary, idx) => {
            const labels = ['👑 #1 Overall Rated', '🎯 Highest Proj. Points', '⚡ Best Fixture Factor'];
            return (
              <div
                key={summary.player.id}
                onClick={() => setSelectedPlayer(summary)}
                className="bg-[#E4E3E0] border-2 border-[#141414] p-4 shadow-[4px_4px_0px_0px_#141414] hover:translate-x-0.5 hover:translate-y-0.5 transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 text-[10px] font-black uppercase bg-[#141414] text-[#E4E3E0]">
                      {labels[idx] || `Top Attacker`}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-black uppercase border ${
                        tierColors[summary.ratingTier] || 'bg-[#141414] text-[#E4E3E0]'
                      }`}
                    >
                      {summary.ratingTier} ({summary.rating}/99)
                    </span>
                  </div>

                  <div className="flex items-center gap-3 my-2">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-[#D0CFCD] border border-[#141414] shrink-0 flex items-center justify-center">
                      <img
                        src={`https://images.fotmob.com/image_resources/playerimages/${summary.player.id}.png`}
                        alt={summary.player.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                      <span className="text-xs font-black text-[#141414]/50">
                        {summary.player.name.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-black uppercase tracking-tight text-[#141414] leading-tight">
                        {summary.player.name}
                      </h3>
                      <div className="text-xs text-[#141414]/70">
                        <strong>{summary.teamName}</strong> • {summary.expectedMinutesPerMatch.toFixed(0)}′ /match
                      </div>
                    </div>
                  </div>

                  {/* Stat Strip */}
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#141414]/20 text-xs">
                    <div className="bg-[#D0CFCD] p-2 border border-[#141414]">
                      <div className="text-[10px] uppercase font-bold text-[#141414]/70">FotMob xG+xA/90</div>
                      <div className="text-base font-black text-[#141414]">{summary.xgXaPer90.toFixed(2)}</div>
                    </div>
                    <div className="bg-[#D0CFCD] p-2 border border-[#141414]">
                      <div className="text-[10px] uppercase font-bold text-[#141414]/70">Total Proj {fantasyLabel} Pts</div>
                      <div className="text-base font-black text-[#1b4332]">
                        {summary.totalProjectedFPLPoints.toFixed(1)} <span className="text-[10px] font-bold">({summary.projectedPointsPerMatch.toFixed(2)}/m)</span>
                      </div>
                    </div>
                  </div>

                  {/* Upcoming Schedule Mini Bar */}
                  <div className="mt-3">
                    <div className="text-[10px] uppercase font-bold text-[#141414]/70 mb-1">
                      Upcoming Run ({roundLabel}{options.startGW}–{roundLabel}{options.endGW})
                    </div>
                    <div className="flex items-center gap-1 overflow-x-auto pb-1">
                      {summary.fixtureBreakdown.map((fx, i) => {
                        const fdrColor = getFDRColorClass(fx.offensiveFDR);
                        return (
                          <div
                            key={i}
                            title={`${roundLabel}${fx.gameweek}: vs ${fx.opponentName} (${fx.isHome ? 'H' : 'A'}) - FDR ${fx.offensiveFDR.toFixed(1)}`}
                            className={`px-1.5 py-0.5 text-[9px] font-black shrink-0 border ${fdrColor.bg} ${fdrColor.text} ${fdrColor.border}`}
                          >
                            {fx.opponentShortName} ({fx.isHome ? 'H' : 'A'})
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-[#141414]/20 flex items-center justify-between text-[11px] font-bold text-[#141414]/80">
                  <span>Team Proj Goals: {summary.totalTeamProjectedXG.toFixed(1)}</span>
                  <span className="underline text-[#141414]">Inspect Breakdown →</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter & Controls Toolbar */}
      <div className="bg-[#D0CFCD] border-2 border-[#141414] p-4 shadow-[4px_4px_0px_0px_#141414] space-y-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          {/* Search Input */}
          <div className="relative flex-grow max-w-md">
            <Search className="w-4 h-4 text-[#141414]/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={options.searchQuery}
              onChange={(e) => setOptions((p) => ({ ...p, searchQuery: e.target.value }))}
              placeholder="Search player, club, or country..."
              className="w-full bg-[#E4E3E0] border border-[#141414] pl-9 pr-3 py-1.5 text-xs text-[#141414] placeholder-[#141414]/50 focus:outline-hidden focus:ring-1 focus:ring-[#141414]"
            />
            {options.searchQuery && (
              <button
                onClick={() => setOptions((p) => ({ ...p, searchQuery: '' }))}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#141414]/60 hover:text-[#141414]"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Filters Group */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Team Dropdown */}
            <div className="flex items-center gap-1 text-xs">
              <span className="text-[11px] font-bold text-[#141414]/70 uppercase hidden sm:inline">Team:</span>
              <select
                value={options.attackerTeamFilter || 'ALL'}
                onChange={(e) => setOptions((p) => ({ ...p, attackerTeamFilter: e.target.value }))}
                className="bg-[#E4E3E0] border border-[#141414] px-2 py-1 text-xs font-bold text-[#141414] focus:outline-hidden"
              >
                <option value="ALL">All Clubs</option>
                {uniqueTeams.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Minutes Played Filter */}
            <div className="flex items-center gap-1 text-xs">
              <span className="text-[11px] font-bold text-[#141414]/70 uppercase hidden sm:inline">Min Mins:</span>
              <select
                value={options.attackerMinMinutes || 0}
                onChange={(e) => setOptions((p) => ({ ...p, attackerMinMinutes: parseInt(e.target.value, 10) }))}
                className="bg-[#E4E3E0] border border-[#141414] px-2 py-1 text-xs font-bold text-[#141414] focus:outline-hidden"
              >
                <option value={0}>All Mins</option>
                <option value={90}>90+ mins</option>
                <option value={180}>180+ mins</option>
                <option value={270}>270+ mins</option>
                <option value={360}>360+ mins</option>
              </select>
            </div>

            {/* Tier Filter */}
            <div className="flex items-center gap-1 text-xs">
              <span className="text-[11px] font-bold text-[#141414]/70 uppercase hidden sm:inline">Tier:</span>
              <select
                value={options.attackerTierFilter || 'all'}
                onChange={(e) => setOptions((p) => ({ ...p, attackerTierFilter: e.target.value as any }))}
                className="bg-[#E4E3E0] border border-[#141414] px-2 py-1 text-xs font-bold text-[#141414] focus:outline-hidden"
              >
                <option value="all">All Tiers</option>
                <option value="elite">Elite (90+)</option>
                <option value="excellent">Excellent (80+)</option>
                <option value="good">Good (70+)</option>
              </select>
            </div>

            {/* View Style Toggle (Table vs Grid) */}
            <div className="flex items-center border border-[#141414] p-0.5 bg-[#E4E3E0]">
              <button
                onClick={() => setViewStyle('table')}
                title="Table View"
                className={`p-1 text-xs transition ${
                  viewStyle === 'table' ? 'bg-[#141414] text-[#E4E3E0]' : 'text-[#141414] hover:bg-[#D0CFCD]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewStyle('grid')}
                title="Cards Grid View"
                className={`p-1 text-xs transition ${
                  viewStyle === 'grid' ? 'bg-[#141414] text-[#E4E3E0]' : 'text-[#141414] hover:bg-[#D0CFCD]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Reset Filters */}
            {(options.searchQuery || options.attackerMinMinutes || options.attackerTeamFilter || options.attackerTierFilter !== 'all') && (
              <button
                onClick={() =>
                  setOptions((p) => ({
                    ...p,
                    searchQuery: '',
                    attackerMinMinutes: 0,
                    attackerTeamFilter: 'ALL',
                    attackerTierFilter: 'all',
                  }))
                }
                className="p-1.5 bg-transparent hover:bg-[#141414] hover:text-[#E4E3E0] border border-[#141414] text-xs font-bold transition flex items-center gap-1"
                title="Reset attacker filters"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}

          </div>
        </div>

        {/* Gameweek / Matchday Lookahead Slider / Selector */}
        <div className="pt-2 border-t border-[#141414]/20 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#141414] uppercase text-[11px]">{roundLabel} Window:</span>
            <div className="flex items-center gap-1">
              <span className="text-[#141414]/70">From {roundLabel}</span>
              <select
                value={options.startGW}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setOptions((p) => ({ ...p, startGW: val, endGW: Math.max(val, p.endGW) }));
                }}
                className="bg-[#E4E3E0] border border-[#141414] px-1.5 py-0.5 font-bold text-[#141414]"
              >
                {Array.from({ length: maxRounds }, (_, i) => i + 1).map((gw) => (
                  <option key={gw} value={gw}>
                    {roundLabel}{gw}
                  </option>
                ))}
              </select>
              <span className="text-[#141414]/70">to {roundLabel}</span>
              <select
                value={options.endGW}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setOptions((p) => ({ ...p, endGW: Math.max(p.startGW, val) }));
                }}
                className="bg-[#E4E3E0] border border-[#141414] px-1.5 py-0.5 font-bold text-[#141414]"
              >
                {Array.from({ length: maxRounds }, (_, i) => i + 1).map((gw) => (
                  <option key={gw} value={gw} disabled={gw < options.startGW}>
                    {roundLabel}{gw}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-[11px] text-[#141414]/80">
            Showing <strong>{projections.length}</strong> attackers • Sorted by{' '}
            <strong>
              {options.attackerSortBy === 'rating' && 'Attacker Rating'}
              {options.attackerSortBy === 'projPoints' && `Total Projected ${fantasyLabel} Points`}
              {options.attackerSortBy === 'projPointsPerMatch' && 'Projected Points / Match'}
              {options.attackerSortBy === 'xgXaPer90' && 'FotMob xG + xA /90'}
              {options.attackerSortBy === 'teamProjXG' && 'Team Projected Goals'}
              {options.attackerSortBy === 'minutesPlayed' && 'Minutes Played'}
              {(!options.attackerSortBy || options.attackerSortBy === 'rating') && ''}
            </strong>{' '}
            ({options.attackerSortOrder === 'asc' ? '▲ Low to High' : '▼ High to Low'})
          </div>
        </div>
      </div>

      {/* Main Content Area: Table View or Grid View */}
      {projections.length === 0 ? (
        <div className="bg-[#D0CFCD] border-2 border-[#141414] p-8 text-center">
          <Info className="w-8 h-8 text-[#141414]/60 mx-auto mb-2" />
          <h3 className="text-base font-black uppercase text-[#141414]">No Attackers Found</h3>
          <p className="text-xs text-[#141414]/70 mt-1 max-w-md mx-auto">
            No players match the active filter criteria. Try clearing the search or lowering the minimum minutes played threshold.
          </p>
          <button
            onClick={() =>
              setOptions((p) => ({
                ...p,
                searchQuery: '',
                attackerMinMinutes: 0,
                attackerTeamFilter: 'ALL',
                attackerTierFilter: 'all',
              }))
            }
            className="mt-3 px-3 py-1.5 bg-[#141414] text-[#E4E3E0] text-xs font-bold uppercase hover:bg-[#2b2a2a] transition"
          >
            Reset Filters
          </button>
        </div>
      ) : viewStyle === 'table' ? (
        /* Dense Table View */
        <div className="border-2 border-[#141414] bg-[#E4E3E0] shadow-[4px_4px_0px_0px_#141414] overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#141414] text-[#E4E3E0] uppercase text-[10px] select-none">
                <th
                  onClick={() => handleSort('rating')}
                  className="p-3 border-r border-[#E4E3E0]/20 font-black cursor-pointer hover:bg-[#2b2a2a] transition"
                >
                  <div className="flex items-center gap-1">
                    <span>Rank & Attacker</span>
                    {options.attackerSortBy === 'rating' && (
                      <span>{options.attackerSortOrder === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </div>
                </th>
                <th className="p-3 border-r border-[#E4E3E0]/20 font-black">Club</th>
                <th
                  onClick={() => handleSort('xgXaPer90')}
                  className="p-3 border-r border-[#E4E3E0]/20 font-black text-right cursor-pointer hover:bg-[#2b2a2a] transition"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>FotMob xG+xA /90</span>
                    {options.attackerSortBy === 'xgXaPer90' && (
                      <span>{options.attackerSortOrder === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('minutesPlayed')}
                  className="p-3 border-r border-[#E4E3E0]/20 font-black text-right cursor-pointer hover:bg-[#2b2a2a] transition hidden sm:table-cell"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Mins (Avg)</span>
                    {options.attackerSortBy === 'minutesPlayed' && (
                      <span>{options.attackerSortOrder === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </div>
                </th>
                <th className="p-3 border-r border-[#E4E3E0]/20 font-black min-w-[200px]">
                  Upcoming Run ({roundLabel}{options.startGW}–{roundLabel}{options.endGW})
                </th>
                <th
                  onClick={() => handleSort('teamProjXG')}
                  className="p-3 border-r border-[#E4E3E0]/20 font-black text-right cursor-pointer hover:bg-[#2b2a2a] transition hidden md:table-cell"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Team Proj xG</span>
                    {options.attackerSortBy === 'teamProjXG' && (
                      <span>{options.attackerSortOrder === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('rating')}
                  className="p-3 border-r border-[#E4E3E0]/20 font-black text-center cursor-pointer hover:bg-[#2b2a2a] transition"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Rating</span>
                    {(!options.attackerSortBy || options.attackerSortBy === 'rating') && (
                      <span>{options.attackerSortOrder === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('projPoints')}
                  className="p-3 border-r border-[#E4E3E0]/20 font-black text-right cursor-pointer hover:bg-[#2b2a2a] transition"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Proj {fantasyLabel} Pts</span>
                    {options.attackerSortBy === 'projPoints' && (
                      <span>{options.attackerSortOrder === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </div>
                </th>
                <th className="p-3 font-black text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/20">
              {projections.map((summary, idx) => {
                return (
                  <tr
                    key={summary.player.id}
                    onClick={() => setSelectedPlayer(summary)}
                    className="hover:bg-[#D0CFCD] transition cursor-pointer"
                  >
                    {/* Rank & Player Info */}
                    <td className="p-3 border-r border-[#141414]/10">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-black text-[#141414]/60 w-5 text-right">
                          {idx + 1}
                        </span>
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-[#D0CFCD] border border-[#141414] shrink-0 flex items-center justify-center">
                          <img
                            src={`https://images.fotmob.com/image_resources/playerimages/${summary.player.id}.png`}
                            alt={summary.player.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                          <span className="text-[10px] font-black text-[#141414]/60">
                            {summary.player.name.slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="font-black text-[#141414] leading-snug">
                            {summary.player.name}
                          </div>
                          <div className="text-[10px] text-[#141414]/70">
                            FotMob #{summary.player.rank || '-'}
                            {summary.player.countryCode ? ` • ${summary.player.countryCode.toUpperCase()}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Team */}
                    <td className="p-3 border-r border-[#141414]/10 font-bold text-[#141414]">
                      <span className="px-2 py-0.5 bg-[#D0CFCD] border border-[#141414] text-[11px]">
                        {summary.teamCode}
                      </span>
                    </td>

                    {/* FotMob xG + xA /90 */}
                    <td className="p-3 border-r border-[#141414]/10 text-right">
                      <div className="font-black text-sm text-[#141414]">
                        {summary.xgXaPer90.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-[#141414]/60">
                        G+A/90: {summary.goalsAssistsPer90.toFixed(2)}
                      </div>
                    </td>

                    {/* Minutes */}
                    <td className="p-3 border-r border-[#141414]/10 text-right hidden sm:table-cell">
                      <div className="font-bold text-[#141414]">
                        {summary.player.minutesPlayed}′
                      </div>
                      <div className="text-[10px] text-[#141414]/60">
                        ~{summary.expectedMinutesPerMatch.toFixed(0)}′ /m ({summary.player.matchesPlayed} apps)
                      </div>
                    </td>

                    {/* Upcoming Fixtures Mini Badges */}
                    <td className="p-3 border-r border-[#141414]/10">
                      <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                        {summary.fixtureBreakdown.map((fx, i) => {
                          const fdrColor = getFDRColorClass(fx.offensiveFDR);
                          return (
                            <div
                              key={i}
                              title={`${roundLabel}${fx.gameweek}: vs ${fx.opponentName} (${fx.isHome ? 'H' : 'A'}) - FDR ${fx.offensiveFDR.toFixed(1)}`}
                              className={`px-1.5 py-0.5 text-[10px] font-black shrink-0 border ${fdrColor.bg} ${fdrColor.text} ${fdrColor.border}`}
                            >
                              {fx.opponentShortName} ({fx.isHome ? 'H' : 'A'})
                            </div>
                          );
                        })}
                      </div>
                    </td>

                    {/* Team Proj xG in Window */}
                    <td className="p-3 border-r border-[#141414]/10 text-right hidden md:table-cell">
                      <div className="font-bold text-[#141414]">
                        {summary.totalTeamProjectedXG.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-[#141414]/60">
                        avg {summary.avgTeamProjectedXG.toFixed(2)}/m
                      </div>
                    </td>

                    {/* Attacker Rating */}
                    <td className="p-3 border-r border-[#141414]/10 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span
                          className={`px-2 py-0.5 text-xs font-black uppercase border ${
                            tierColors[summary.ratingTier] || 'bg-[#141414] text-[#E4E3E0]'
                          }`}
                        >
                          {summary.rating}
                        </span>
                        <span className="text-[9px] font-bold text-[#141414]/70 uppercase mt-0.5">
                          {summary.ratingTier}
                        </span>
                      </div>
                    </td>

                    {/* Projected FPL Points */}
                    <td className="p-3 border-r border-[#141414]/10 text-right">
                      <div className="font-black text-sm text-[#1b4332]">
                        {summary.totalProjectedFPLPoints.toFixed(1)} <span className="text-[10px]">pts</span>
                      </div>
                      <div className="text-[10px] font-bold text-[#141414]/70">
                        {summary.projectedPointsPerMatch.toFixed(2)} /match
                      </div>
                    </td>

                    {/* Action */}
                    <td className="p-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPlayer(summary);
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold bg-[#141414] text-[#E4E3E0] hover:bg-[#2b2a2a] transition uppercase"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Cards Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projections.map((summary) => (
            <div
              key={summary.player.id}
              onClick={() => setSelectedPlayer(summary)}
              className="bg-[#E4E3E0] border-2 border-[#141414] p-4 shadow-[4px_4px_0px_0px_#141414] hover:translate-x-0.5 hover:translate-y-0.5 transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 text-[10px] font-black uppercase bg-[#D0CFCD] border border-[#141414]">
                    {summary.teamName} ({summary.teamCode})
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-black uppercase border ${
                      tierColors[summary.ratingTier] || 'bg-[#141414] text-[#E4E3E0]'
                    }`}
                  >
                    {summary.ratingTier} • {summary.rating}/99
                  </span>
                </div>

                <div className="flex items-center gap-3 my-2">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-[#D0CFCD] border border-[#141414] shrink-0 flex items-center justify-center">
                    <img
                      src={`https://images.fotmob.com/image_resources/playerimages/${summary.player.id}.png`}
                      alt={summary.player.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <span className="text-xs font-black text-[#141414]/50">
                      {summary.player.name.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-black uppercase tracking-tight text-[#141414]">
                      {summary.player.name}
                    </h3>
                    <div className="text-xs text-[#141414]/70">
                      FotMob {isUcl ? 'UCL' : 'PL'} Rank #{summary.player.rank || '-'} • {summary.expectedMinutesPerMatch.toFixed(0)}′ /m
                    </div>
                  </div>
                </div>

                {/* Stat Grid */}
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#141414]/20 text-xs">
                  <div className="bg-[#D0CFCD] p-2 border border-[#141414]">
                    <div className="text-[10px] uppercase font-bold text-[#141414]/70">FotMob xG+xA/90</div>
                    <div className="text-base font-black text-[#141414]">{summary.xgXaPer90.toFixed(2)}</div>
                  </div>
                  <div className="bg-[#D0CFCD] p-2 border border-[#141414]">
                    <div className="text-[10px] uppercase font-bold text-[#141414]/70">Total Proj {fantasyLabel} Pts</div>
                    <div className="text-base font-black text-[#1b4332]">
                      {summary.totalProjectedFPLPoints.toFixed(1)} <span className="text-[10px] font-bold">({summary.projectedPointsPerMatch.toFixed(2)}/m)</span>
                    </div>
                  </div>
                </div>

                {/* Fixture Run */}
                <div className="mt-3">
                  <div className="text-[10px] uppercase font-bold text-[#141414]/70 mb-1">
                    Fixture Difficulty Run ({roundLabel}{options.startGW}–{roundLabel}{options.endGW})
                  </div>
                  <div className="flex items-center gap-1 overflow-x-auto pb-1">
                    {summary.fixtureBreakdown.map((fx, i) => {
                      const fdrColor = getFDRColorClass(fx.offensiveFDR);
                      return (
                        <div
                          key={i}
                          title={`${roundLabel}${fx.gameweek}: vs ${fx.opponentName} (${fx.isHome ? 'H' : 'A'}) - FDR ${fx.offensiveFDR.toFixed(1)}`}
                          className={`px-1.5 py-0.5 text-[9px] font-black shrink-0 border ${fdrColor.bg} ${fdrColor.text} ${fdrColor.border}`}
                        >
                          {fx.opponentShortName} ({fx.isHome ? 'H' : 'A'})
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-[#141414]/20 flex items-center justify-between text-xs">
                <span className="text-[11px] text-[#141414]/70">Team xG: {summary.totalTeamProjectedXG.toFixed(1)}</span>
                <span className="font-bold underline text-[#141414] text-[11px]">Match Breakdown →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Attacker Detail Modal */}
      <AttackerDetailModal
        summary={selectedPlayer}
        onClose={() => setSelectedPlayer(null)}
        startGW={options.startGW}
        endGW={options.endGW}
        tournamentMode={options.tournamentMode}
      />

    </div>
  );
};
