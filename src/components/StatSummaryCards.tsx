import React from 'react';
import { Flame, ShieldAlert, Swords } from 'lucide-react';
import { TeamFDRSummary, FDRFilterOptions } from '../types';

interface StatSummaryCardsProps {
  summaries: TeamFDRSummary[];
  options: FDRFilterOptions;
  onSelectTeam: (summary: TeamFDRSummary) => void;
}

export const StatSummaryCards: React.FC<StatSummaryCardsProps> = ({
  summaries,
  options,
  onSelectTeam,
}) => {
  if (!summaries || summaries.length === 0) return null;

  const isUcl = options.tournamentMode === 'ucl';
  const roundLabel = isUcl ? 'MD' : 'GW';

  // Best Attackers (Lowest avgOffensiveFDR)
  const bestAttacks = [...summaries]
    .sort((a, b) => a.avgOffensiveFDR - b.avgOffensiveFDR)
    .slice(0, 3);

  // Best Defenders (Lowest avgDefensiveFDR)
  const bestDefenses = [...summaries]
    .sort((a, b) => a.avgDefensiveFDR - b.avgDefensiveFDR)
    .slice(0, 3);

  // Toughest Runs (Highest avgOverallFDR)
  const toughestRuns = [...summaries]
    .sort((a, b) => b.avgOverallFDR - a.avgOverallFDR)
    .slice(0, 3);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 font-mono text-[#141414]">
      
      {/* ⚔️ Top Attacking Fixture Runs */}
      <div className="bg-[#E4E3E0] border border-[#141414] p-4">
        <div className="flex items-center justify-between mb-3 border-b border-[#141414]/20 pb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#141414] text-[#E4E3E0]">
              <Swords className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#141414]">
                Best Attacking Runs
              </h3>
              <p className="text-[10px] text-[#141414]/70">{roundLabel}{options.startGW}-{roundLabel}{options.endGW} lowest xGC opponents</p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-[#141414] bg-[#D0CFCD] px-2 py-0.5 border border-[#141414] uppercase">
            FWD / MID
          </span>
        </div>

        <div className="space-y-2">
          {bestAttacks.map((s, idx) => (
            <div
              key={s.team.id}
              onClick={() => onSelectTeam(s)}
              className="flex items-center justify-between p-2 bg-[#F0EFEF] hover:bg-white border border-[#141414]/30 hover:border-[#141414] cursor-pointer transition"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-black text-[#141414]/50 w-4">{idx + 1}.</span>
                <div>
                  <div className="text-xs font-bold text-[#141414] flex items-center gap-1.5">
                    {s.team.name}
                    <span className="text-[10px] text-[#141414]/60 font-normal">({s.team.short_name})</span>
                  </div>
                  <div className="text-[10px] text-[#141414]/70">
                    Team xG: <strong>{s.fotmobXG?.perMatch.toFixed(2) || '1.5'}</strong>/m • <span className="text-[#1b4332] font-bold">Proj: +{s.totalProjectedXG.toFixed(1)} xG</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-2 py-0.5 text-xs font-bold bg-[#1b4332] text-white border border-[#141414]">
                  FDR {s.avgOffensiveFDR.toFixed(2)}
                </span>
                <div className="text-[9px] text-[#1b4332] mt-0.5 font-bold uppercase">Easiest Scorer</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 🛡️ Top Defensive Clean Sheet Runs */}
      <div className="bg-[#E4E3E0] border border-[#141414] p-4">
        <div className="flex items-center justify-between mb-3 border-b border-[#141414]/20 pb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#141414] text-[#E4E3E0]">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#141414]">
                Best Clean Sheet Runs
              </h3>
              <p className="text-[10px] text-[#141414]/70">{roundLabel}{options.startGW}-{roundLabel}{options.endGW} lowest xG opponents</p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-[#141414] bg-[#D0CFCD] px-2 py-0.5 border border-[#141414] uppercase">
            DEF / GK
          </span>
        </div>

        <div className="space-y-2">
          {bestDefenses.map((s, idx) => (
            <div
              key={s.team.id}
              onClick={() => onSelectTeam(s)}
              className="flex items-center justify-between p-2 bg-[#F0EFEF] hover:bg-white border border-[#141414]/30 hover:border-[#141414] cursor-pointer transition"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-black text-[#141414]/50 w-4">{idx + 1}.</span>
                <div>
                  <div className="text-xs font-bold text-[#141414] flex items-center gap-1.5">
                    {s.team.name}
                    <span className="text-[10px] text-[#141414]/60 font-normal">({s.team.short_name})</span>
                  </div>
                  <div className="text-[10px] text-[#141414]/70">
                    Team xGC: <strong>{s.fotmobXGC?.perMatch.toFixed(2) || '1.1'}</strong>/m • <span className="text-[#1b4332] font-bold">Proj: -{s.totalProjectedXGC.toFixed(1)} xGC</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-2 py-0.5 text-xs font-bold bg-[#1b4332] text-white border border-[#141414]">
                  FDR {s.avgDefensiveFDR.toFixed(2)}
                </span>
                <div className="text-[9px] text-[#1b4332] mt-0.5 font-bold uppercase">Clean Sheet Odds</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 🔴 Toughest Runs To Avoid */}
      <div className="bg-[#E4E3E0] border border-[#141414] p-4">
        <div className="flex items-center justify-between mb-3 border-b border-[#141414]/20 pb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#141414] text-[#E4E3E0]">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#141414]">
                Toughest Fixture Traps
              </h3>
              <p className="text-[10px] text-[#141414]/70">{roundLabel}{options.startGW}-{roundLabel}{options.endGW} hardest overall schedule</p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-[#b7094c] bg-[#b7094c]/10 px-2 py-0.5 border border-[#b7094c] uppercase">
            Avoid
          </span>
        </div>

        <div className="space-y-2">
          {toughestRuns.map((s, idx) => (
            <div
              key={s.team.id}
              onClick={() => onSelectTeam(s)}
              className="flex items-center justify-between p-2 bg-[#F0EFEF] hover:bg-white border border-[#141414]/30 hover:border-[#141414] cursor-pointer transition"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-black text-[#141414]/50 w-4">{idx + 1}.</span>
                <div>
                  <div className="text-xs font-bold text-[#141414] flex items-center gap-1.5">
                    {s.team.name}
                    <span className="text-[10px] text-[#141414]/60 font-normal">({s.team.short_name})</span>
                  </div>
                  <div className="text-[10px] text-[#141414]/70">
                    Proj xG: <strong className="text-[#141414]">{s.totalProjectedXG.toFixed(1)}</strong> • xGC: <strong className="text-[#b7094c]">{s.totalProjectedXGC.toFixed(1)}</strong>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-2 py-0.5 text-xs font-bold bg-[#b7094c] text-white border border-[#141414]">
                  FDR {s.avgOverallFDR.toFixed(2)}
                </span>
                <div className="text-[9px] text-[#b7094c] mt-0.5 font-bold uppercase">Brutal Run</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
