import React from 'react';
import { RefreshCw, Shield, Swords, Layers, HelpCircle, Activity, Flame, Trophy } from 'lucide-react';
import { ViewMode, TournamentMode } from '../types';

interface HeaderProps {
  tournamentMode: TournamentMode;
  setTournamentMode: (mode: TournamentMode) => void;
  lastFetched?: string;
  isLiveFotmob: boolean;
  isLiveFpl: boolean;
  isLoading: boolean;
  onRefresh: () => void;
  onOpenInfo: () => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

export const Header: React.FC<HeaderProps> = ({
  tournamentMode,
  setTournamentMode,
  lastFetched,
  isLiveFotmob,
  isLiveFpl,
  isLoading,
  onRefresh,
  onOpenInfo,
  viewMode,
  setViewMode,
}) => {
  const isUcl = tournamentMode === 'ucl';

  return (
    <header className="bg-[#E4E3E0] border-b border-[#141414] text-[#141414] sticky top-0 z-30 font-mono">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        
        {/* Tournament Switcher Strip */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#141414]/15 pb-2.5">
          <div className="flex items-center gap-1.5 p-1 bg-[#D0CFCD] border border-[#141414]">
            <button
              onClick={() => setTournamentMode('fpl')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-black uppercase transition border ${
                !isUcl
                  ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]'
                  : 'bg-transparent text-[#141414] border-transparent hover:border-[#141414]'
              }`}
            >
              <span>🏴󠁧󠁢󠁥󠁮󠁧󠁿</span>
              <span>Premier League (FPL)</span>
            </button>

            <button
              onClick={() => setTournamentMode('ucl')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-black uppercase transition border ${
                isUcl
                  ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]'
                  : 'bg-transparent text-[#141414] border-transparent hover:border-[#141414]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-[#fb8500]" />
              <span>Champions League (UCL Fantasy)</span>
              <span className="px-1 py-0.2 text-[9px] font-black uppercase bg-[#fb8500] text-[#141414]">
                36 Teams
              </span>
            </button>
          </div>

          <div className="text-[11px] text-[#141414]/70 font-bold hidden md:flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#1b4332]" />
            <span>Active Tournament: {isUcl ? 'UEFA Champions League 2026/27 (League Phase MD1–MD8)' : 'English Premier League (GW1–GW38)'}</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#141414] text-[#E4E3E0] border border-[#141414] flex items-center justify-center">
              {isUcl ? <Trophy className="w-6 h-6 text-[#fb8500]" /> : <Activity className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#141414] uppercase">
                  {isUcl ? 'UCL Fantasy xG & xGC FDR' : 'FPL xG & xGC FDR'}
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold bg-[#D0CFCD] text-[#141414] border border-[#141414] uppercase">
                  {isUcl ? 'FotMob UCL League Phase' : 'FotMob + FPL API'}
                </span>
              </div>
              <p className="text-xs text-[#141414]/70 font-medium">
                {isUcl
                  ? '36 Champions League Clubs • Expected Goals (xG) Offensive FDR & Opponent Conceded (xGC) Defensive FDR'
                  : 'Expected Goals (xG) Offensive FDR & Expected Goals Conceded (xGC) Defensive FDR'}
              </p>
            </div>
          </div>

          {/* Controls & Sync Status */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            
            {/* Sync Indicators */}
            <div className="hidden lg:flex items-center gap-2 text-xs px-3 py-1.5 bg-[#D0CFCD] border border-[#141414] text-[#141414]">
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isLiveFotmob ? 'bg-[#1b4332]' : 'bg-[#fb8500]'}`} />
                FotMob: <strong>{isLiveFotmob ? (isUcl ? 'Live UCL xG' : 'Live xG') : 'Season Data'}</strong>
              </span>
              <span className="opacity-40">|</span>
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isLiveFpl ? 'bg-[#1b4332]' : 'bg-[#fb8500]'}`} />
                {isUcl ? 'UCL' : 'FPL'}: <strong>{isLiveFpl ? 'Live Matches' : 'Cached'}</strong>
              </span>
            </div>

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isLoading}
              title={`Refresh FotMob & ${isUcl ? 'UCL' : 'FPL'} Data`}
              className="p-2 sm:px-3 sm:py-2 text-xs font-bold bg-transparent hover:bg-[#141414] hover:text-[#E4E3E0] border border-[#141414] text-[#141414] transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isLoading ? 'Syncing...' : 'Sync'}</span>
            </button>

            {/* Info / Formula Guide */}
            <button
              onClick={onOpenInfo}
              className="p-2 sm:px-3 sm:py-2 text-xs font-bold bg-transparent hover:bg-[#141414] hover:text-[#E4E3E0] border border-[#141414] text-[#141414] transition flex items-center gap-1.5"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">How FDR Works</span>
            </button>
          </div>
        </div>

        {/* View Mode Toggle Row */}
        <div className="mt-3 pt-3 border-t border-[#141414]/20 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-[#D0CFCD] border border-[#141414] overflow-x-auto max-w-full">
            <button
              onClick={() => setViewMode('offensive')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition whitespace-nowrap border ${
                viewMode === 'offensive'
                  ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]'
                  : 'bg-transparent text-[#141414] border-transparent hover:border-[#141414]'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Offensive FDR (xGC)</span>
            </button>

            <button
              onClick={() => setViewMode('defensive')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition whitespace-nowrap border ${
                viewMode === 'defensive'
                  ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]'
                  : 'bg-transparent text-[#141414] border-transparent hover:border-[#141414]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Defensive FDR (xG)</span>
            </button>

            <button
              onClick={() => setViewMode('overall')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition whitespace-nowrap border ${
                viewMode === 'overall'
                  ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]'
                  : 'bg-transparent text-[#141414] border-transparent hover:border-[#141414]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Overall Combined</span>
            </button>

            <button
              onClick={() => setViewMode('comparison')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition whitespace-nowrap border ${
                viewMode === 'comparison'
                  ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]'
                  : 'bg-transparent text-[#141414] border-transparent hover:border-[#141414]'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{isUcl ? 'vs UEFA Base FDR' : 'vs Official FPL FDR'}</span>
            </button>

            <button
              onClick={() => setViewMode('attackers')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition whitespace-nowrap border ${
                viewMode === 'attackers'
                  ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]'
                  : 'bg-[#fb8500]/20 text-[#141414] border-[#fb8500] hover:bg-[#fb8500]/40'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-[#fb8500]" />
              <span>Best Attackers</span>
              <span className="px-1 py-0.2 text-[9px] font-black uppercase bg-[#fb8500] text-[#141414]">
                FotMob xG+xA
              </span>
            </button>
          </div>

          <div className="text-[11px] text-[#141414]/70 flex items-center gap-2">
            <span>
              {viewMode === 'offensive' && '🎯 Targets Strikers & Midfielders (opponent xGC)'}
              {viewMode === 'defensive' && '🛡️ Targets Clean Sheets (opponent xG)'}
              {viewMode === 'overall' && '⚖️ Combined Attacking & Defensive difficulty'}
              {viewMode === 'comparison' && (isUcl ? '🔍 Compares FotMob xG FDR against baseline European ratings' : '🔍 Compares FotMob xG FDR against generic FPL ratings')}
              {viewMode === 'attackers' && (isUcl ? '🔥 UCL Attacker Ratings & Proj. UCL Fantasy Points based on FotMob xG+xA/90 and Matchday schedules' : '🔥 Player Ratings & Proj. FPL Points based on FotMob xG+xA/90 and fixture schedules')}
            </span>
          </div>
        </div>

      </div>
    </header>
  );
};
