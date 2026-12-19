import React from 'react';
import { X, Calendar } from 'lucide-react';
import { TeamFDRSummary, FDRFilterOptions } from '../types';
import { getFDRColorClass } from '../utils/fdrCalculator';

interface TeamDetailModalProps {
  summary: TeamFDRSummary | null;
  onClose: () => void;
  options: FDRFilterOptions;
}

export const TeamDetailModal: React.FC<TeamDetailModalProps> = ({
  summary,
  onClose,
  options,
}) => {
  if (!summary) return null;

  const isUcl = options.tournamentMode === 'ucl';
  const roundLabel = isUcl ? 'MD' : 'GW';

  const { team, fotmobXG, fotmobXGC, fixtures, avgOffensiveFDR, avgDefensiveFDR } = summary;

  // Flatten fixtures across selected GW window
  const activeFixtures: any[] = [];
  for (let gw = options.startGW; gw <= options.endGW; gw++) {
    const list = fixtures[gw] || [];
    list.forEach((fx) => activeFixtures.push(fx));
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#141414]/70 flex items-center justify-center p-4 overflow-y-auto font-mono">
      <div className="bg-[#E4E3E0] border border-[#141414] max-w-2xl w-full p-6 relative text-[#141414] my-8 shadow-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 bg-[#D0CFCD] hover:bg-[#141414] hover:text-[#E4E3E0] border border-[#141414] text-[#141414] transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-4 mb-6 border-b border-[#141414]/20 pb-4">
          <div className="p-3 bg-[#141414] text-[#E4E3E0] font-black text-xl border border-[#141414]">
            {team.short_name}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black uppercase">{team.name}</h2>
              <span className="text-xs font-bold bg-[#D0CFCD] text-[#141414] px-2.5 py-0.5 border border-[#141414]">
                {isUcl ? 'UCL Club' : 'FPL ID: #' + team.id}
              </span>
            </div>
            <p className="text-xs text-[#141414]/70 mt-0.5">
              FotMob Expected Goals Analysis & Schedule Projections
            </p>
          </div>
        </div>

        {/* FotMob Stats Spotlight Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="bg-[#F0EFEF] border border-[#141414] p-3 text-center">
            <span className="text-[10px] font-bold text-[#141414]/70 uppercase tracking-wider block mb-1">
              FotMob xG / Match
            </span>
            <span className="text-xl font-black text-[#141414]">
              {fotmobXG?.perMatch.toFixed(2) || '1.50'}
            </span>
            <span className="text-[10px] text-[#141414]/60 block mt-0.5">
              Rank #{fotmobXG?.rank || '-'} ({((fotmobXG as any)?.value ?? fotmobXG?.statValue ?? 0).toFixed(1)} Total in {fotmobXG?.matchesPlayed || 2} MP)
            </span>
          </div>

          <div className="bg-[#F0EFEF] border border-[#141414] p-3 text-center">
            <span className="text-[10px] font-bold text-[#141414]/70 uppercase tracking-wider block mb-1">
              FotMob xGC / Match
            </span>
            <span className="text-xl font-black text-[#141414]">
              {fotmobXGC?.perMatch.toFixed(2) || '1.10'}
            </span>
            <span className="text-[10px] text-[#141414]/60 block mt-0.5">
              Rank #{fotmobXGC?.rank || '-'} ({((fotmobXGC as any)?.value ?? fotmobXGC?.statValue ?? 0).toFixed(1)} Conceded in {fotmobXGC?.matchesPlayed || 2} MP)
            </span>
          </div>

          <div className="bg-[#F0EFEF] border border-[#141414] p-3 text-center">
            <span className="text-[10px] font-bold text-[#141414]/70 uppercase tracking-wider block mb-1">
              Avg Offense FDR
            </span>
            <span className="text-xl font-black text-[#141414]">
              {avgOffensiveFDR.toFixed(2)}
            </span>
            <span className="text-[10px] text-[#141414]/60 block mt-0.5">
              {roundLabel}{options.startGW}-{roundLabel}{options.endGW} Attack
            </span>
          </div>

          <div className="bg-[#F0EFEF] border border-[#141414] p-3 text-center">
            <span className="text-[10px] font-bold text-[#141414]/70 uppercase tracking-wider block mb-1">
              Avg Defense FDR
            </span>
            <span className="text-xl font-black text-[#141414]">
              {avgDefensiveFDR.toFixed(2)}
            </span>
            <span className="text-[10px] text-[#141414]/60 block mt-0.5">
              {roundLabel}{options.startGW}-{roundLabel}{options.endGW} Defense
            </span>
          </div>
        </div>

        {/* Window Total Projections Banner */}
        <div className="bg-[#141414] text-[#E4E3E0] border border-[#141414] p-3.5 mb-6 flex flex-wrap items-center justify-between text-xs font-mono">
          <div>
            <span className="text-[#E4E3E0]/70 uppercase text-[10px] block font-bold">
              {roundLabel}{options.startGW}-{roundLabel}{options.endGW} Cumulative Projections ({activeFixtures.length} Matches)
            </span>
            <div className="flex flex-wrap items-center gap-4 mt-1">
              <span>Projected xG: <strong className="text-emerald-400 font-extrabold text-sm">+{summary.totalProjectedXG.toFixed(2)}</strong></span>
              <span>Projected xGC: <strong className="text-rose-400 font-extrabold text-sm">-{summary.totalProjectedXGC.toFixed(2)}</strong></span>
            </div>
          </div>
          <div className="text-right text-[10px] text-[#E4E3E0]/70 mt-1 sm:mt-0 font-medium border-l border-[#E4E3E0]/20 pl-3">
            <div>~{summary.avgProjectedXG.toFixed(2)} xG / match</div>
            <div>~{summary.avgProjectedXGC.toFixed(2)} xGC / match</div>
          </div>
        </div>

        {/* Fixture Schedule Table */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#141414] mb-3 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#141414]" />
            Upcoming Fixtures Breakdown ({roundLabel}{options.startGW} - {roundLabel}{options.endGW})
          </h3>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {activeFixtures.length === 0 ? (
              <div className="text-xs text-[#141414]/50 py-4 text-center">No fixtures in selected window.</div>
            ) : (
              activeFixtures.map((fx) => {
                const offColor = getFDRColorClass(fx.offensiveFDR);
                const defColor = getFDRColorClass(fx.defensiveFDR);

                return (
                  <div
                    key={fx.fixtureId}
                    className="bg-[#F0EFEF] border border-[#141414]/40 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-[#141414] bg-[#D0CFCD] px-2 py-1 border border-[#141414] text-xs">
                        {roundLabel}{fx.gameweek}
                      </span>
                      <div>
                        <div className="font-bold text-[#141414] flex items-center gap-1.5 text-sm">
                          vs {fx.opponentName} ({fx.opponentShortName})
                          <span className="text-[10px] text-[#141414] font-semibold uppercase bg-[#D0CFCD] px-1.5 py-0.5 border border-[#141414]">
                            {fx.isHome ? 'Home' : 'Away'}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#141414]/70 mt-0.5">
                          Opponent FotMob Stats: xG {fx.opponentXGPerMatch} | xGC {fx.opponentXGCPerMatch}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className="text-[9px] text-[#141414]/70 block font-medium">Offense FDR</span>
                        <span className={`inline-block px-2 py-0.5 text-xs font-bold border border-[#141414] ${offColor.bg} ${offColor.text}`}>
                          {fx.offensiveFDR}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-[9px] text-[#141414]/70 block font-medium">Defense FDR</span>
                        <span className={`inline-block px-2 py-0.5 text-xs font-bold border border-[#141414] ${defColor.bg} ${defColor.text}`}>
                          {fx.defensiveFDR}
                        </span>
                      </div>

                      <div className="bg-[#E4E3E0] border border-[#141414] p-1.5 text-[10px] text-[#141414] font-bold text-center min-w-[75px]">
                        <div>Proj xG: <strong>{fx.projectedXGFor}</strong></div>
                        <div>Proj xGA: <strong>{fx.projectedXGAgainst}</strong></div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="mt-6 pt-4 border-t border-[#141414]/20 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#141414] text-[#E4E3E0] font-bold text-xs hover:bg-[#2b2a2a] transition"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
