import React, { useState } from 'react';
import { Search, Calendar, ArrowUpDown, ChevronRight, SlidersHorizontal, Filter, X, RotateCcw } from 'lucide-react';
import { FDRFilterOptions, FixtureTypeFilter, FotmobRankFilter } from '../types';

interface FDRControlsProps {
  options: FDRFilterOptions;
  setOptions: React.Dispatch<React.SetStateAction<FDRFilterOptions>>;
  currentGameweek: number;
}

export const FDRControls: React.FC<FDRControlsProps> = ({
  options,
  setOptions,
  currentGameweek,
}) => {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const isUcl = options.tournamentMode === 'ucl';
  const roundLabel = isUcl ? 'MD' : 'GW';
  const maxRounds = isUcl ? 8 : 38;

  const handleQuickWindow = (span: number) => {
    const startGW = currentGameweek || 1;
    const endGW = Math.min(maxRounds, startGW + span - 1);
    setOptions((prev) => ({
      ...prev,
      startGW,
      endGW,
    }));
  };

  const handleAllGWs = () => {
    setOptions((prev) => ({
      ...prev,
      startGW: 1,
      endGW: maxRounds,
    }));
  };

  const hasActiveFilters =
    Boolean(options.searchQuery.trim()) ||
    options.maxFDR !== undefined ||
    options.minProjectedXG !== undefined ||
    options.maxProjectedXGC !== undefined ||
    (options.fixtureFilter && options.fixtureFilter !== 'all') ||
    (options.fotmobRankFilter && options.fotmobRankFilter !== 'all');

  const handleClearFilters = () => {
    setOptions((prev) => ({
      ...prev,
      searchQuery: '',
      maxFDR: undefined,
      minProjectedXG: undefined,
      maxProjectedXGC: undefined,
      fixtureFilter: 'all',
      fotmobRankFilter: 'all',
    }));
  };

  return (
    <div className="bg-[#E4E3E0] border border-[#141414] p-4 mb-6 font-mono text-[#141414]">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        
        {/* Search Bar */}
        <div className="md:col-span-4 relative">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#141414]/70 mb-1">
            Search Team
          </label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#141414]/50" />
            <input
              type="text"
              placeholder={isUcl ? 'Filter clubs (e.g. Real Madrid, PSG, ARS)...' : 'Filter teams (e.g. Arsenal, MCI)...'}
              value={options.searchQuery}
              onChange={(e) => setOptions((p) => ({ ...p, searchQuery: e.target.value }))}
              className="w-full pl-9 pr-8 py-2 bg-[#F0EFEF] border border-[#141414] text-xs text-[#141414] placeholder-[#141414]/40 focus:outline-none focus:bg-white transition"
            />
            {options.searchQuery && (
              <button
                onClick={() => setOptions((p) => ({ ...p, searchQuery: '' }))}
                className="absolute right-2.5 top-2.5 text-[#141414]/60 hover:text-[#141414]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Gameweek / Matchday Window Range */}
        <div className="md:col-span-5">
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#141414]/70 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#141414]" />
              {isUcl ? `UCL Matchday Window (${roundLabel} ${options.startGW} - ${roundLabel} ${options.endGW})` : `Gameweek Window (GW ${options.startGW} - GW ${options.endGW})`}
            </label>
            <div className="flex gap-1 text-[11px]">
              <button
                onClick={() => handleQuickWindow(3)}
                className="px-2 py-0.5 border border-[#141414] bg-[#D0CFCD] hover:bg-[#141414] hover:text-[#E4E3E0] text-[#141414] font-medium transition"
              >
                Next 3
              </button>
              <button
                onClick={() => handleQuickWindow(5)}
                className="px-2 py-0.5 border border-[#141414] bg-[#D0CFCD] hover:bg-[#141414] hover:text-[#E4E3E0] text-[#141414] font-medium transition"
              >
                Next 5
              </button>
              {!isUcl && (
                <button
                  onClick={() => handleQuickWindow(8)}
                  className="px-2 py-0.5 border border-[#141414] bg-[#D0CFCD] hover:bg-[#141414] hover:text-[#E4E3E0] text-[#141414] font-medium transition"
                >
                  Next 8
                </button>
              )}
              <button
                onClick={handleAllGWs}
                className="px-2 py-0.5 border border-[#141414] bg-[#D0CFCD] hover:bg-[#141414] hover:text-[#E4E3E0] text-[#141414] font-medium transition"
              >
                {isUcl ? 'All 8 MDs' : 'All 38'}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-[#F0EFEF] border border-[#141414] p-2">
            <span className="text-xs font-bold text-[#141414]/70 pl-1">{roundLabel}</span>
            <select
              value={options.startGW}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                setOptions((p) => ({
                  ...p,
                  startGW: val,
                  endGW: Math.max(val, p.endGW),
                }));
              }}
              className="bg-white border border-[#141414] text-xs font-bold px-2 py-1 text-[#141414] focus:outline-none cursor-pointer"
            >
              {Array.from({ length: maxRounds }, (_, i) => i + 1).map((gw) => (
                <option key={gw} value={gw}>
                  {roundLabel} {gw} {gw === currentGameweek ? '(Current)' : ''}
                </option>
              ))}
            </select>

            <ChevronRight className="w-4 h-4 text-[#141414]/60" />

            <span className="text-xs font-bold text-[#141414]/70">{roundLabel}</span>
            <select
              value={options.endGW}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                setOptions((p) => ({
                  ...p,
                  endGW: Math.max(p.startGW, val),
                }));
              }}
              className="bg-white border border-[#141414] text-xs font-bold px-2 py-1 text-[#141414] focus:outline-none cursor-pointer"
            >
              {Array.from({ length: maxRounds }, (_, i) => i + 1).map((gw) => (
                <option key={gw} value={gw} disabled={gw < options.startGW}>
                  {roundLabel} {gw}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sorting Selector */}
        <div className="md:col-span-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#141414]/70 mb-1 flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#141414]" />
            Sort Teams By
          </label>
          <div className="flex gap-1.5">
            <select
              value={typeof options.sortBy === 'string' && options.sortBy.startsWith('gw_') ? 'specificGW' : options.sortBy}
              onChange={(e) => {
                const val = e.target.value;
                if (val !== 'specificGW') {
                  setOptions((p) => ({ ...p, sortBy: val as any }));
                }
              }}
              className="w-full bg-[#F0EFEF] border border-[#141414] px-2 py-2 text-xs font-semibold text-[#141414] focus:outline-none cursor-pointer"
            >
              <option value="offensive">Offensive FDR (Easiest Scorer)</option>
              <option value="defensive">Defensive FDR (Best Clean Sheet)</option>
              <option value="overall">Overall FDR (Combined)</option>
              <option value="fplOfficial">{isUcl ? 'UEFA Base Rating' : 'Official FPL Rating'}</option>
              <option value="fdrValueEdge">{isUcl ? 'FDR Value Edge (vs Base Rating)' : 'FDR Value Edge (vs FPL Official)'}</option>
              <option value="projectedXG">Projected xG (Most Goals Scored)</option>
              <option value="projectedXGC">Projected xGC (Least Conceded)</option>
              <option value="netProjectedXG">Net Projected Goals (xG - xGC)</option>
              <option value="avgProjectedXG">Per-Game Projected xG</option>
              <option value="avgProjectedXGC">Per-Game Projected xGC</option>
              <option value="seasonXGPerMatch">Season xG / Match (FotMob)</option>
              <option value="seasonXGCPerMatch">Season xGC / Match (FotMob)</option>

              {typeof options.sortBy === 'string' && options.sortBy.startsWith('gw_') && (
                <option value="specificGW">
                  Sorted by {roundLabel} {options.sortBy.replace('gw_', '')} Difficulty
                </option>
              )}

              <option value="homeGamesCount">Most Home Games in Window</option>
              <option value="doubleGWsCount">{isUcl ? 'Most Double Matchdays' : 'Most Double Gameweeks'}</option>
              <option value="name">Team Name (Alphabetical)</option>
            </select>

            <button
              onClick={() =>
                setOptions((p) => ({
                  ...p,
                  sortOrder: p.sortOrder === 'asc' ? 'desc' : 'asc',
                }))
              }
              title={options.sortOrder === 'asc' ? 'Ascending Order' : 'Descending Order'}
              className="px-2.5 py-2 bg-[#D0CFCD] border border-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0] text-xs font-bold text-[#141414] transition flex items-center justify-center shrink-0"
            >
              {options.sortOrder === 'asc' ? '▲ ASC' : '▼ DESC'}
            </button>
          </div>
        </div>

      </div>

      {/* Filter Drawer Toggle & Quick Actions Bar */}
      <div className="mt-3 pt-3 border-t border-[#141414]/20 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`px-3 py-1.5 border border-[#141414] font-bold text-xs flex items-center gap-1.5 transition ${
              showAdvancedFilters || hasActiveFilters
                ? 'bg-[#141414] text-[#E4E3E0]'
                : 'bg-[#F0EFEF] text-[#141414] hover:bg-[#D0CFCD]'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Filter & Refine</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="px-2.5 py-1.5 border border-[#141414] bg-[#b7094c]/10 hover:bg-[#b7094c] text-[#b7094c] hover:text-white font-bold text-xs flex items-center gap-1 transition"
              title="Reset all active filters"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}

          {/* Home/Away Slider */}
          <div className="flex items-center gap-2 bg-[#F0EFEF] border border-[#141414] px-2.5 py-1 text-[11px]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#141414]/70" />
            <span className="text-[#141414]/70 font-medium">Home Advantage:</span>
            <input
              type="range"
              min="0"
              max="0.30"
              step="0.05"
              value={options.homeAwayWeight}
              onChange={(e) => setOptions((p) => ({ ...p, homeAwayWeight: parseFloat(e.target.value) }))}
              className="w-20 accent-[#141414] cursor-pointer"
            />
            <span className="font-bold text-[#141414]">{(options.homeAwayWeight * 100).toFixed(0)}%</span>
          </div>
        </div>

        {/* Difficulty Color Legend */}
        <div className="flex items-center gap-2 text-[#141414] text-[10px] font-bold flex-wrap">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-[#1b4332] border border-[#141414] inline-block"></span> 1 - Easy
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-[#40916c] border border-[#141414] inline-block"></span> 2
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-[#d0cfcd] border border-[#141414] inline-block"></span> 3
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-[#fb8500] border border-[#141414] inline-block"></span> 4
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-[#b7094c] border border-[#141414] inline-block"></span> 5 - Hard
          </span>
        </div>
      </div>

      {/* Expandable Advanced Filtering Panel */}
      {showAdvancedFilters && (
        <div className="mt-3 pt-3 border-t-2 border-[#141414] bg-[#F0EFEF] p-3.5 border border-[#141414] space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#141414] border-b border-[#141414]/20 pb-1 flex items-center justify-between">
            <span>Refine Team Selection by Custom Rules</span>
            <span className="text-[10px] font-normal text-[#141414]/60">Select filters to narrow down targets</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            {/* Max FDR Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#141414]/70 mb-1">
                Max Avg FDR Threshold
              </label>
              <select
                value={options.maxFDR !== undefined ? options.maxFDR : 'all'}
                onChange={(e) => {
                  const val = e.target.value;
                  setOptions((p) => ({
                    ...p,
                    maxFDR: val === 'all' ? undefined : parseFloat(val),
                  }));
                }}
                className="w-full bg-white border border-[#141414] px-2 py-1.5 text-xs font-semibold"
              >
                <option value="all">Any FDR Difficulty (All 5)</option>
                <option value="2.5">Easy Schedules Only (≤ 2.50)</option>
                <option value="3.0">Easy & Fair (≤ 3.00)</option>
                <option value="3.5">Favorable to Moderate (≤ 3.50)</option>
                <option value="4.0">Avoid Very Hard (≤ 4.00)</option>
              </select>
            </div>

            {/* Min Projected xG Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#141414]/70 mb-1">
                Min Total Projected xG
              </label>
              <select
                value={options.minProjectedXG !== undefined ? options.minProjectedXG : 'all'}
                onChange={(e) => {
                  const val = e.target.value;
                  setOptions((p) => ({
                    ...p,
                    minProjectedXG: val === 'all' ? undefined : parseFloat(val),
                  }));
                }}
                className="w-full bg-white border border-[#141414] px-2 py-1.5 text-xs font-semibold"
              >
                <option value="all">Any xG Target</option>
                <option value="4">At least +4.0 Projected Goals</option>
                <option value="6">At least +6.0 Projected Goals</option>
                <option value="8">At least +8.0 Projected Goals</option>
                <option value="10">High Attack Target (+10.0+ Goals)</option>
              </select>
            </div>

            {/* Max Projected xGC Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#141414]/70 mb-1">
                Max Total Projected xGC
              </label>
              <select
                value={options.maxProjectedXGC !== undefined ? options.maxProjectedXGC : 'all'}
                onChange={(e) => {
                  const val = e.target.value;
                  setOptions((p) => ({
                    ...p,
                    maxProjectedXGC: val === 'all' ? undefined : parseFloat(val),
                  }));
                }}
                className="w-full bg-white border border-[#141414] px-2 py-1.5 text-xs font-semibold"
              >
                <option value="all">Any xGC Target</option>
                <option value="3">Solid Clean Sheet Shield (≤ 3.0 Conceded)</option>
                <option value="5">Good Defense (≤ 5.0 Conceded)</option>
                <option value="7">Fair Defense (≤ 7.0 Conceded)</option>
              </select>
            </div>

            {/* Fixture Schedule Type Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#141414]/70 mb-1">
                Fixture Schedule Rules
              </label>
              <select
                value={options.fixtureFilter || 'all'}
                onChange={(e) => setOptions((p) => ({ ...p, fixtureFilter: e.target.value as FixtureTypeFilter }))}
                className="w-full bg-white border border-[#141414] px-2 py-1.5 text-xs font-semibold"
              >
                <option value="all">All Schedules</option>
                <option value="dgw">{isUcl ? 'Double Matchday Teams Only' : 'Double Gameweek Teams Only'}</option>
                <option value="min3home">3+ Home Games in Window</option>
                <option value="noBlanks">{isUcl ? 'Hide Blank Matchday Teams' : 'Hide Blank Gameweek Teams'}</option>
              </select>
            </div>

            {/* FotMob League Rank Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#141414]/70 mb-1">
                FotMob Season Rank
              </label>
              <select
                value={options.fotmobRankFilter || 'all'}
                onChange={(e) => setOptions((p) => ({ ...p, fotmobRankFilter: e.target.value as FotmobRankFilter }))}
                className="w-full bg-white border border-[#141414] px-2 py-1.5 text-xs font-semibold"
              >
                <option value="all">{isUcl ? 'All 36 Clubs' : 'All 20 Teams'}</option>
                <option value="top5attack">Top 5 Attacking Teams</option>
                <option value="top10attack">Top 10 Attacking Teams</option>
                <option value="top5defense">Top 5 Defensive Teams</option>
                <option value="top10defense">Top 10 Defensive Teams</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Active Filter Pill Badges */}
      {hasActiveFilters && (
        <div className="mt-2.5 pt-2 border-t border-[#141414]/10 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-bold text-[#141414]/60 uppercase text-[10px]">Active Filters:</span>

          {options.searchQuery.trim() && (
            <span className="inline-flex items-center gap-1 bg-[#141414] text-[#E4E3E0] px-2 py-0.5 font-bold">
              Search: "{options.searchQuery}"
              <X
                onClick={() => setOptions((p) => ({ ...p, searchQuery: '' }))}
                className="w-3 h-3 cursor-pointer hover:text-rose-400"
              />
            </span>
          )}

          {options.maxFDR !== undefined && (
            <span className="inline-flex items-center gap-1 bg-[#1b4332] text-white px-2 py-0.5 font-bold">
              Max FDR ≤ {options.maxFDR.toFixed(1)}
              <X
                onClick={() => setOptions((p) => ({ ...p, maxFDR: undefined }))}
                className="w-3 h-3 cursor-pointer hover:text-rose-300"
              />
            </span>
          )}

          {options.minProjectedXG !== undefined && (
            <span className="inline-flex items-center gap-1 bg-[#1b4332] text-white px-2 py-0.5 font-bold">
              Min Proj xG ≥ +{options.minProjectedXG.toFixed(1)}
              <X
                onClick={() => setOptions((p) => ({ ...p, minProjectedXG: undefined }))}
                className="w-3 h-3 cursor-pointer hover:text-rose-300"
              />
            </span>
          )}

          {options.maxProjectedXGC !== undefined && (
            <span className="inline-flex items-center gap-1 bg-[#b7094c] text-white px-2 py-0.5 font-bold">
              Max Proj xGC ≤ -{options.maxProjectedXGC.toFixed(1)}
              <X
                onClick={() => setOptions((p) => ({ ...p, maxProjectedXGC: undefined }))}
                className="w-3 h-3 cursor-pointer hover:text-rose-300"
              />
            </span>
          )}

          {options.fixtureFilter && options.fixtureFilter !== 'all' && (
            <span className="inline-flex items-center gap-1 bg-[#141414] text-[#E4E3E0] px-2 py-0.5 font-bold">
              {options.fixtureFilter === 'dgw'
                ? (isUcl ? 'DMD Teams Only' : 'DGW Teams Only')
                : options.fixtureFilter === 'min3home'
                ? '3+ Home Games'
                : (isUcl ? 'No Blank Matchdays' : 'No Blank Gameweeks')}
              <X
                onClick={() => setOptions((p) => ({ ...p, fixtureFilter: 'all' }))}
                className="w-3 h-3 cursor-pointer hover:text-rose-400"
              />
            </span>
          )}

          {options.fotmobRankFilter && options.fotmobRankFilter !== 'all' && (
            <span className="inline-flex items-center gap-1 bg-[#141414] text-[#E4E3E0] px-2 py-0.5 font-bold">
              {options.fotmobRankFilter === 'top5attack'
                ? 'Top 5 Attackers'
                : options.fotmobRankFilter === 'top10attack'
                ? 'Top 10 Attackers'
                : options.fotmobRankFilter === 'top5defense'
                ? 'Top 5 Defenses'
                : 'Top 10 Defenses'}
              <X
                onClick={() => setOptions((p) => ({ ...p, fotmobRankFilter: 'all' }))}
                className="w-3 h-3 cursor-pointer hover:text-rose-400"
              />
            </span>
          )}
        </div>
      )}
    </div>
  );
};

