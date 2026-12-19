import React, { useState } from 'react';
import {
  TeamFDRSummary,
  FDRFilterOptions,
  CalculatedFixtureFDR,
  FDRSortKey,
} from '../types';
import { getFDRColorClass } from '../utils/fdrCalculator';
import { ChevronRight, Info } from 'lucide-react';

interface FDRTableProps {
  summaries: TeamFDRSummary[];
  options: FDRFilterOptions;
  setOptions?: React.Dispatch<React.SetStateAction<FDRFilterOptions>>;
  currentGameweek: number;
  onSelectTeam: (summary: TeamFDRSummary) => void;
}

export const FDRTable: React.FC<FDRTableProps> = ({
  summaries,
  options,
  setOptions,
  currentGameweek,
  onSelectTeam,
}) => {
  const isUcl = options.tournamentMode === 'ucl';
  const roundLabel = isUcl ? 'MD' : 'GW';

  const [activeTooltip, setActiveTooltip] = useState<{
    teamId: number;
    gw: number;
    fixture: CalculatedFixtureFDR;
  } | null>(null);

  // Generate array of gameweeks in the selected window
  const gameweekList: number[] = [];
  for (let gw = options.startGW; gw <= options.endGW; gw++) {
    gameweekList.push(gw);
  }

  const getActiveFDRScore = (fixture: CalculatedFixtureFDR) => {
    switch (options.viewMode) {
      case 'offensive':
        return fixture.offensiveFDR;
      case 'defensive':
        return fixture.defensiveFDR;
      case 'overall':
        return fixture.overallFDR;
      case 'comparison':
        return fixture.offensiveFDR; // default display
      default:
        return fixture.offensiveFDR;
    }
  };

  const getActiveAvgFDR = (summary: TeamFDRSummary) => {
    switch (options.viewMode) {
      case 'offensive':
        return summary.avgOffensiveFDR;
      case 'defensive':
        return summary.avgDefensiveFDR;
      case 'overall':
      case 'comparison':
      default:
        return summary.avgOverallFDR;
    }
  };

  const handleHeaderSort = (sortKey: FDRSortKey) => {
    if (!setOptions) return;
    setOptions((prev) => {
      if (prev.sortBy === sortKey) {
        return { ...prev, sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' };
      }
      return { ...prev, sortBy: sortKey, sortOrder: 'asc' };
    });
  };

  const renderSortIndicator = (sortKey: FDRSortKey) => {
    if (options.sortBy !== sortKey) return null;
    return (
      <span className="inline-block ml-1 text-emerald-400 font-bold">
        {options.sortOrder === 'asc' ? '▲' : '▼'}
      </span>
    );
  };

  return (
    <div className="bg-[#E4E3E0] border border-[#141414] overflow-hidden mb-8 font-mono text-[#141414]">
      
      {/* Table Container with Horizontal Scroll */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          
          {/* Table Header */}
          <thead>
            <tr className="bg-[#141414] text-[#E4E3E0] text-[11px] font-bold uppercase tracking-wider">
              <th
                onClick={() => handleHeaderSort('name')}
                className="py-3 px-4 sticky left-0 z-20 bg-[#141414] border-r border-[#E4E3E0]/20 min-w-[180px] sm:min-w-[210px] cursor-pointer hover:bg-[#252525] transition select-none"
                title="Click to sort alphabetically by team name"
              >
                <div className="flex items-center justify-between">
                  <span>Team & FotMob Stats</span>
                  {renderSortIndicator('name')}
                </div>
              </th>
              
              <th
                onClick={() => handleHeaderSort(options.viewMode === 'offensive' ? 'offensive' : options.viewMode === 'defensive' ? 'defensive' : 'overall')}
                className="py-3 px-3 text-center border-r border-[#E4E3E0]/20 min-w-[85px] cursor-pointer hover:bg-[#252525] transition select-none"
                title="Click to sort by Average FDR Difficulty"
              >
                <div className="flex items-center justify-center">
                  <span>Avg FDR</span>
                  {renderSortIndicator(options.viewMode === 'offensive' ? 'offensive' : options.viewMode === 'defensive' ? 'defensive' : 'overall')}
                </div>
              </th>

              <th
                onClick={() => handleHeaderSort(options.sortBy === 'projectedXG' ? 'projectedXGC' : 'projectedXG')}
                className="py-3 px-3 text-center border-r border-[#E4E3E0]/20 min-w-[110px] cursor-pointer hover:bg-[#252525] transition select-none"
                title={`Click to sort by Projected xG/xGC over ${roundLabel}${options.startGW}-${roundLabel}${options.endGW}`}
              >
                <div className="flex items-center justify-center">
                  <span>Proj xG/xGC</span>
                  {renderSortIndicator('projectedXG')}
                  {renderSortIndicator('projectedXGC')}
                  {renderSortIndicator('netProjectedXG')}
                </div>
              </th>

              {gameweekList.map((gw) => {
                const gwKey = `gw_${gw}` as FDRSortKey;
                const isGWActiveSort = options.sortBy === gwKey;
                return (
                  <th
                    key={gw}
                    onClick={() => handleHeaderSort(gwKey)}
                    className={`py-3 px-2 text-center border-r border-[#E4E3E0]/20 min-w-[65px] cursor-pointer hover:bg-[#252525] transition select-none ${
                      gw === currentGameweek ? 'bg-[#2b2a2a] text-[#E4E3E0] font-extrabold' : ''
                    }`}
                    title={`Click to sort teams by ${roundLabel}${gw} difficulty`}
                  >
                    <div className="flex flex-col items-center justify-center">
                      <span className="flex items-center">
                        {roundLabel}{gw}
                        {isGWActiveSort && (
                          <span className="text-emerald-400 font-bold ml-0.5">
                            {options.sortOrder === 'asc' ? '▲' : '▼'}
                          </span>
                        )}
                      </span>
                      {gw === currentGameweek && (
                        <span className="text-[8px] bg-[#E4E3E0] text-[#141414] px-1 py-0.2 font-bold mt-0.5 uppercase">
                          Current
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-[#141414]/20 text-xs">
            {summaries.map((summary) => {
              const avgScore = getActiveAvgFDR(summary);
              const avgColor = getFDRColorClass(avgScore);

              return (
                <tr
                  key={summary.team.id}
                  className="hover:bg-[#F0EFEF] transition group"
                >
                  {/* Team Sticky Column */}
                  <td
                    onClick={() => onSelectTeam(summary)}
                    className="py-2.5 px-4 sticky left-0 z-10 bg-[#E4E3E0] group-hover:bg-[#F0EFEF] border-r border-[#141414] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#141414] group-hover:underline">
                            {summary.team.name}
                          </span>
                          <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#D0CFCD] text-[#141414] border border-[#141414]">
                            {summary.team.short_name}
                          </span>
                        </div>

                        {/* FotMob Season Metrics */}
                        <div className="flex items-center gap-2 mt-1 text-[10px] text-[#141414]/70">
                          <span title="FotMob Expected Goals Per Match">
                            xG: <strong>{summary.fotmobXG?.perMatch.toFixed(2) || '1.50'}</strong>
                          </span>
                          <span className="opacity-40">|</span>
                          <span title="FotMob Expected Goals Conceded Per Match">
                            xGC: <strong>{summary.fotmobXGC?.perMatch.toFixed(2) || '1.10'}</strong>
                          </span>
                        </div>

                        {/* Window Projected xG / xGC */}
                        <div className="text-[9px] text-[#141414]/80 mt-0.5 font-bold">
                          {roundLabel}{options.startGW}-{options.endGW} Proj: <span className="text-[#1b4332]">{summary.totalProjectedXG.toFixed(1)} xG</span> | <span className="text-[#b7094c]">{summary.totalProjectedXGC.toFixed(1)} xGC</span>
                        </div>
                      </div>

                      <ChevronRight className="w-4 h-4 text-[#141414]/50 group-hover:text-[#141414] transition" />
                    </div>
                  </td>

                  {/* Avg FDR Badge */}
                  <td className="py-2.5 px-3 text-center border-r border-[#141414]/30 font-bold">
                    <span
                      className={`inline-block px-2.5 py-1 text-xs border border-[#141414] ${avgColor.bg} ${avgColor.text}`}
                    >
                      {avgScore.toFixed(2)}
                    </span>
                  </td>

                  {/* Window Projected Goals Column */}
                  <td className="py-2.5 px-2 text-center border-r border-[#141414]/30">
                    <div className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono">
                      <span className="font-extrabold text-[#1b4332] bg-[#1b4332]/10 px-1.5 py-0.5 border border-[#1b4332]/30 w-full" title={`Total Projected xG over ${roundLabel}${options.startGW}-${roundLabel}${options.endGW}`}>
                        +{summary.totalProjectedXG.toFixed(2)} xG
                      </span>
                      <span className="font-extrabold text-[#b7094c] bg-[#b7094c]/10 px-1.5 py-0.5 border border-[#b7094c]/30 w-full" title={`Total Projected xGC over ${roundLabel}${options.startGW}-${roundLabel}${options.endGW}`}>
                        -{summary.totalProjectedXGC.toFixed(2)} xGC
                      </span>
                    </div>
                  </td>

                  {/* Gameweek Fixtures */}
                  {gameweekList.map((gw) => {
                    const fixturesInGW = summary.fixtures[gw] || [];

                    if (fixturesInGW.length === 0) {
                      return (
                        <td
                          key={gw}
                          className="py-2.5 px-1 text-center border-r border-[#141414]/20 bg-[#D0CFCD]/50 text-[#141414]/50 font-medium"
                        >
                          BLANK
                        </td>
                      );
                    }

                    return (
                      <td
                        key={gw}
                        className="py-1.5 px-1 text-center border-r border-[#141414]/20 align-middle relative"
                      >
                        <div className="flex flex-col gap-1 items-center justify-center">
                          {fixturesInGW.map((fx) => {
                            const score = getActiveFDRScore(fx);
                            const colorClass = getFDRColorClass(score);

                            return (
                              <div
                                key={fx.fixtureId}
                                onMouseEnter={() =>
                                  setActiveTooltip({
                                    teamId: summary.team.id,
                                    gw,
                                    fixture: fx,
                                  })
                                }
                                onMouseLeave={() => setActiveTooltip(null)}
                                onClick={() => onSelectTeam(summary)}
                                className={`w-full py-1 px-1 cursor-pointer transition transform hover:scale-105 border ${colorClass.bg} ${colorClass.border} ${colorClass.text} flex flex-col items-center justify-center relative`}
                              >
                                {/* Opponent & H/A */}
                                <div className="text-[11px] font-black leading-tight flex items-center justify-center gap-0.5">
                                  <span>{fx.opponentShortName}</span>
                                  <span className="text-[9px] opacity-90 uppercase font-bold">
                                    ({fx.isHome ? 'H' : 'A'})
                                  </span>
                                </div>

                                {/* Rating Badge */}
                                <div className="text-[9px] font-bold mt-0.5 flex items-center gap-1">
                                  {options.viewMode === 'comparison' ? (
                                    <div className="flex items-center gap-1 bg-[#141414]/20 px-1 text-[8px]">
                                      <span>xG:{fx.offensiveFDR.toFixed(1)}</span>
                                      <span>|</span>
                                      <span>{isUcl ? 'UCL' : 'FPL'}:{fx.fplOfficialFDR}</span>
                                    </div>
                                  ) : (
                                    <span>{score.toFixed(1)}</span>
                                  )}
                                </div>

                                {/* Projected Goals Micro-Badge */}
                                <div
                                  className="text-[8px] font-bold opacity-90 tracking-tight mt-0.5 bg-[#141414]/25 px-1 py-0.1"
                                  title={`Projected ${fx.projectedXGFor} goals for vs ${fx.projectedXGAgainst} goals against`}
                                >
                                  {fx.projectedXGFor} v {fx.projectedXGAgainst}
                                </div>

                                {/* Floating Tooltip Popup */}
                                {activeTooltip &&
                                  activeTooltip.teamId === summary.team.id &&
                                  activeTooltip.gw === gw &&
                                  activeTooltip.fixture.fixtureId === fx.fixtureId && (
                                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 w-56 bg-[#141414] text-[#E4E3E0] border border-[#141414] p-3 text-left pointer-events-none font-mono">
                                      <div className="flex items-center justify-between border-b border-[#E4E3E0]/20 pb-1.5 mb-1.5">
                                        <span className="font-bold text-xs text-[#E4E3E0]">
                                          {summary.team.name} vs {fx.opponentName}
                                        </span>
                                        <span className="text-[10px] text-[#141414] font-bold bg-[#E4E3E0] px-1.5 py-0.5">
                                          {fx.isHome ? 'HOME' : 'AWAY'}
                                        </span>
                                      </div>

                                      <div className="space-y-1 text-[11px]">
                                        <div className="flex justify-between text-[#E4E3E0]/90">
                                          <span>Offensive FDR (xGC):</span>
                                          <strong className="font-bold">{fx.offensiveFDR}</strong>
                                        </div>
                                        <div className="flex justify-between text-[#E4E3E0]/90">
                                          <span>Defensive FDR (xG):</span>
                                          <strong className="font-bold">{fx.defensiveFDR}</strong>
                                        </div>
                                        <div className="flex justify-between text-[#E4E3E0]/60 text-[10px]">
                                          <span>{isUcl ? 'UEFA Base Rating:' : 'Official FPL Rating:'}</span>
                                          <strong className="text-[#E4E3E0]">{fx.fplOfficialFDR} / 5</strong>
                                        </div>

                                        <div className="mt-2 pt-1.5 border-t border-[#E4E3E0]/20 grid grid-cols-2 gap-1 text-[10px]">
                                          <div className="bg-[#2b2a2a] p-1 border border-[#E4E3E0]/20">
                                            <span className="text-[#E4E3E0]/60 block">Proj Goals:</span>
                                            <strong className="text-[#E4E3E0] text-xs font-bold">{fx.projectedXGFor}</strong>
                                          </div>
                                          <div className="bg-[#2b2a2a] p-1 border border-[#E4E3E0]/20">
                                            <span className="text-[#E4E3E0]/60 block">Proj Conceded:</span>
                                            <strong className="text-[#E4E3E0] text-xs font-bold">{fx.projectedXGAgainst}</strong>
                                          </div>
                                        </div>

                                        <div className="text-[9px] text-[#E4E3E0]/60 mt-1">
                                          Opponent {fx.opponentShortName} xG: <strong>{fx.opponentXGPerMatch}</strong> | xGC: <strong>{fx.opponentXGCPerMatch}</strong>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                              </div>
                            );
                          })}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Table Footer / Legend */}
      <div className="bg-[#D0CFCD] px-4 py-3 border-t border-[#141414] flex flex-wrap items-center justify-between text-xs text-[#141414] gap-2 font-mono">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#141414]" />
          <span>Click any team row to inspect deep FotMob xG/xGC metrics and fixture projections.</span>
        </div>
        <div>
          Showing <strong className="text-[#141414]">{summaries.length}</strong> teams across {roundLabel}{options.startGW}-{roundLabel}{options.endGW}
        </div>
      </div>

    </div>
  );
};
