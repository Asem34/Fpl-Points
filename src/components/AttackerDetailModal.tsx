import React from 'react';
import { AttackerProjectionSummary, TournamentMode } from '../types';
import { getFDRColorClass } from '../utils/fdrCalculator';
import {
  X,
  Activity,
  Flame,
  Calendar,
  Shield,
  Clock,
  TrendingUp,
  Award,
  ExternalLink,
} from 'lucide-react';

interface AttackerDetailModalProps {
  summary: AttackerProjectionSummary | null;
  onClose: () => void;
  startGW: number;
  endGW: number;
  tournamentMode?: TournamentMode;
}

export const AttackerDetailModal: React.FC<AttackerDetailModalProps> = ({
  summary,
  onClose,
  startGW,
  endGW,
  tournamentMode = 'fpl',
}) => {
  if (!summary) return null;

  const isUcl = tournamentMode === 'ucl';
  const roundLabel = isUcl ? 'MD' : 'GW';
  const fantasyLabel = isUcl ? 'UCL Fantasy' : 'FPL';

  const {
    player,
    teamSummary,
    teamCode,
    teamName,
    xgXaPer90,
    goalsAssistsPer90,
    expectedMinutesPerMatch,
    rating,
    ratingTier,
    totalProjectedXgXa,
    totalProjectedFPLPoints,
    projectedPointsPerMatch,
    totalTeamProjectedXG,
    avgTeamProjectedXG,
    fixtureBreakdown,
  } = summary;

  const tierColors: Record<string, string> = {
    ELITE: 'bg-[#1b4332] text-[#E4E3E0] border-[#1b4332]',
    EXCELLENT: 'bg-[#2d6a4f] text-[#E4E3E0] border-[#2d6a4f]',
    GOOD: 'bg-[#141414] text-[#E4E3E0] border-[#141414]',
    FAIR: 'bg-[#fb8500] text-[#141414] border-[#fb8500]',
    RISKY: 'bg-[#b7094c] text-[#E4E3E0] border-[#b7094c]',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-mono">
      <div
        className="bg-[#E4E3E0] border-2 border-[#141414] shadow-[8px_8px_0px_0px_#141414] w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-[#141414] text-[#E4E3E0] p-4 flex items-center justify-between border-b border-[#141414]">
          <div className="flex items-center gap-3">
            {/* Player Avatar */}
            <div className="relative w-12 h-12 bg-[#2b2a2a] border border-[#E4E3E0]/30 rounded-full overflow-hidden flex items-center justify-center shrink-0">
              <img
                src={`https://images.fotmob.com/image_resources/playerimages/${player.id}.png`}
                alt={player.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <span className="text-xs font-black text-[#E4E3E0]/50 absolute">
                {player.name.slice(0, 2).toUpperCase()}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-[#E4E3E0]">
                  {player.name}
                </h2>
                <span
                  className={`px-2 py-0.5 text-[10px] font-black uppercase border ${
                    tierColors[ratingTier] || 'bg-[#141414] text-[#E4E3E0]'
                  }`}
                >
                  {ratingTier}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#E4E3E0]/70">
                <span className="font-bold text-[#E4E3E0]">{teamName}</span>
                <span>•</span>
                <span>FotMob {isUcl ? 'UCL' : 'PL'} Rank #{player.rank || '-'}</span>
                {player.countryCode && (
                  <>
                    <span>•</span>
                    <span className="uppercase">{player.countryCode}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#E4E3E0] hover:text-[#141414] border border-transparent hover:border-[#141414] transition text-[#E4E3E0]"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Scrollable */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-grow space-y-6">
          
          {/* Key KPI Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#D0CFCD] border border-[#141414] p-3">
              <div className="text-[10px] uppercase font-bold text-[#141414]/70 flex items-center gap-1">
                <Flame className="w-3 h-3 text-[#b7094c]" />
                Attacker Rating
              </div>
              <div className="text-2xl font-black text-[#141414] mt-0.5">
                {rating}
                <span className="text-xs font-bold text-[#141414]/60">/99</span>
              </div>
              <div className="text-[10px] font-bold text-[#141414]/80 mt-1 uppercase">
                Tier: {ratingTier}
              </div>
            </div>

            <div className="bg-[#D0CFCD] border border-[#141414] p-3">
              <div className="text-[10px] uppercase font-bold text-[#141414]/70 flex items-center gap-1">
                <Activity className="w-3 h-3 text-[#1b4332]" />
                FotMob xG + xA /90
              </div>
              <div className="text-2xl font-black text-[#141414] mt-0.5">
                {xgXaPer90.toFixed(2)}
              </div>
              <div className="text-[10px] text-[#141414]/70 mt-1">
                G+A/90: {goalsAssistsPer90.toFixed(2)}
              </div>
            </div>

            <div className="bg-[#D0CFCD] border border-[#141414] p-3">
              <div className="text-[10px] uppercase font-bold text-[#141414]/70 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-[#1b4332]" />
                Total Proj {fantasyLabel} Pts
              </div>
              <div className="text-2xl font-black text-[#1b4332] mt-0.5">
                {totalProjectedFPLPoints.toFixed(1)}
              </div>
              <div className="text-[10px] font-bold text-[#141414]/80 mt-1">
                {roundLabel}{startGW}-{roundLabel}{endGW} ({projectedPointsPerMatch.toFixed(2)}/m)
              </div>
            </div>

            <div className="bg-[#D0CFCD] border border-[#141414] p-3">
              <div className="text-[10px] uppercase font-bold text-[#141414]/70 flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#141414]" />
                Est. Minutes / Match
              </div>
              <div className="text-2xl font-black text-[#141414] mt-0.5">
                {expectedMinutesPerMatch.toFixed(0)}′
              </div>
              <div className="text-[10px] text-[#141414]/70 mt-1">
                {player.minutesPlayed}′ in {player.matchesPlayed} apps
              </div>
            </div>
          </div>

          {/* Fixture Schedule Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-black uppercase text-[#141414] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {isUcl ? 'Matchday-by-Matchday Projections' : 'Gameweek-by-Gameweek Projections'} ({roundLabel}{startGW} - {roundLabel}{endGW})
              </h3>
              <span className="text-[11px] text-[#141414]/70">
                Team Total Proj Goals: <strong>{totalTeamProjectedXG.toFixed(2)}</strong> (avg {avgTeamProjectedXG.toFixed(2)}/m)
              </span>
            </div>

            <div className="border border-[#141414] overflow-x-auto bg-[#D0CFCD]/40">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#141414] text-[#E4E3E0] uppercase text-[10px]">
                    <th className="p-2 border-r border-[#E4E3E0]/20 font-black">{roundLabel}</th>
                    <th className="p-2 border-r border-[#E4E3E0]/20 font-black">Opponent</th>
                    <th className="p-2 border-r border-[#E4E3E0]/20 font-black text-center">FDR</th>
                    <th className="p-2 border-r border-[#E4E3E0]/20 font-black text-right">Team Proj xG</th>
                    <th className="p-2 border-r border-[#E4E3E0]/20 font-black text-right">Player Proj xG+xA</th>
                    <th className="p-2 font-black text-right">Proj {fantasyLabel} Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141414]/20">
                  {fixtureBreakdown.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-[#141414]/60 font-bold">
                        No scheduled fixtures found for {teamName} in {roundLabel}{startGW}-{roundLabel}{endGW}.
                      </td>
                    </tr>
                  ) : (
                    fixtureBreakdown.map((fx, idx) => {
                      const fdrClass = getFDRColorClass(fx.offensiveFDR);
                      return (
                        <tr key={idx} className="hover:bg-[#E4E3E0] transition">
                          <td className="p-2 border-r border-[#141414]/10 font-bold text-[#141414]">
                            {roundLabel}{fx.gameweek}
                          </td>
                          <td className="p-2 border-r border-[#141414]/10 font-bold">
                            <span className="inline-flex items-center gap-1.5">
                              <span>{fx.opponentName}</span>
                              <span className="text-[10px] px-1 py-0.2 bg-[#141414]/10 rounded-xs uppercase">
                                {fx.isHome ? 'Home' : 'Away'}
                              </span>
                            </span>
                          </td>
                          <td className="p-2 border-r border-[#141414]/10 text-center">
                            <span className={`px-2 py-0.5 text-[11px] font-black border ${fdrClass.bg} ${fdrClass.text} ${fdrClass.border}`}>
                              {fx.offensiveFDR.toFixed(1)}
                            </span>
                          </td>
                          <td className="p-2 border-r border-[#141414]/10 text-right font-bold text-[#141414]">
                            {fx.projectedTeamXG.toFixed(2)}
                          </td>
                          <td className="p-2 border-r border-[#141414]/10 text-right font-bold text-[#141414]">
                            {fx.projectedXgXa.toFixed(2)}
                          </td>
                          <td className="p-2 text-right font-black text-sm text-[#1b4332]">
                            {fx.projectedFPLPoints.toFixed(1)} pts
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {fixtureBreakdown.length > 0 && (
                  <tfoot>
                    <tr className="bg-[#D0CFCD] font-black border-t-2 border-[#141414] text-xs">
                      <td colSpan={3} className="p-2 uppercase">
                        Window Totals ({fixtureBreakdown.length} matches)
                      </td>
                      <td className="p-2 text-right">{totalTeamProjectedXG.toFixed(2)}</td>
                      <td className="p-2 text-right">{totalProjectedXgXa.toFixed(2)}</td>
                      <td className="p-2 text-right text-sm text-[#1b4332]">
                        {totalProjectedFPLPoints.toFixed(1)} pts
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>

          {/* Model Formula Breakdown */}
          <div className="bg-[#D0CFCD]/60 border border-[#141414] p-4 text-xs space-y-2">
            <h4 className="font-black uppercase text-[#141414] flex items-center gap-1.5 text-xs">
              <Award className="w-3.5 h-3.5" />
              How This Projection Works
            </h4>
            <div className="text-[11px] text-[#141414]/80 space-y-1.5 leading-relaxed">
              <p>
                <strong>1. Individual Quality:</strong> Uses FotMob official <strong>xG + xA per 90</strong> ({xgXaPer90.toFixed(2)}) as the foundational talent metric, adjusted for expected playing time ({expectedMinutesPerMatch.toFixed(0)} mins).
              </p>
              <p>
                <strong>2. Fixture Schedule Multiplier:</strong> In each match, the player’s goal involvement scales with {teamName}’s projected goals against the opponent’s expected goals conceded (xGC). Easier fixtures increase projected attacking returns.
              </p>
              <p>
                <strong>3. {fantasyLabel} Point Translation:</strong> Combines appearance baseline (2 pts for 60+ mins), weighted attacking return points (~3.8 pts per xG+xA), and anticipated Bonus Point System (BPS) returns.
              </p>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-[#D0CFCD] p-3 border-t border-[#141414] flex items-center justify-between text-xs">
          <a
            href={
              isUcl
                ? 'https://www.fotmob.com/leagues/42/stats/season/47760/players/_expected_goals_and_expected_assists_per_90'
                : 'https://www.fotmob.com/leagues/47/stats/season/36781/players/_expected_goals_and_expected_assists_per_90/premier-league-players'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#141414] hover:underline flex items-center gap-1 text-[11px] font-bold"
          >
            <span>FotMob Stats Source</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#141414] text-[#E4E3E0] font-bold text-xs uppercase hover:bg-[#2b2a2a] transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
