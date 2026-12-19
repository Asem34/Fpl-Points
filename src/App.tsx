import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  FotmobStatsResponse,
  FotmobAttackersResponse,
  FPLTeam,
  FPLEvent,
  FPLFixture,
  FDRFilterOptions,
  TeamFDRSummary,
  TournamentMode,
} from './types';
import { calculateFDRSummaries } from './utils/fdrCalculator';
import { Header } from './components/Header';
import { FDRControls } from './components/FDRControls';
import { StatSummaryCards } from './components/StatSummaryCards';
import { FDRTable } from './components/FDRTable';
import { BestAttackersSection } from './components/BestAttackersSection';
import { TeamDetailModal } from './components/TeamDetailModal';
import { InfoGuideModal } from './components/InfoGuideModal';
import { AlertCircle, RefreshCw, Activity, Flame, ArrowRight, Trophy } from 'lucide-react';

interface AppDataset {
  fotmob: FotmobStatsResponse;
  attackers?: FotmobAttackersResponse;
  fpl: {
    teams: FPLTeam[];
    events: FPLEvent[];
    fixtures: FPLFixture[];
    liveFpl: boolean;
  };
  tournament?: string;
  lastFetched: string;
}

export default function App() {
  const [tournamentMode, setTournamentMode] = useState<TournamentMode>('fpl');
  const [fplData, setFplData] = useState<AppDataset | null>(null);
  const [uclData, setUclData] = useState<AppDataset | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(false);
  const [selectedTeamSummary, setSelectedTeamSummary] = useState<TeamFDRSummary | null>(null);

  // Filter and view configuration state
  const [options, setOptions] = useState<FDRFilterOptions>({
    tournamentMode: 'fpl',
    startGW: 1,
    endGW: 8,
    viewMode: 'offensive',
    sortBy: 'offensive',
    sortOrder: 'asc',
    searchQuery: '',
    homeAwayWeight: 0.15,
  });

  // Current active data based on tournament mode
  const activeData = tournamentMode === 'ucl' ? uclData : fplData;

  const fetchFPL = useCallback(async (forceRefresh = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(forceRefresh ? '/api/fdr?refresh=1' : '/api/fdr');
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'Failed to fetch FPL data');

      setFplData(json);

      // Auto detect current or next gameweek from FPL events
      const events: FPLEvent[] = json.fpl?.events || [];
      const currentEvent = events.find((e) => e.is_current) || events.find((e) => e.is_next) || events[0];
      if (currentEvent && tournamentMode === 'fpl') {
        const cGW = currentEvent.id;
        setOptions((prev) => ({
          ...prev,
          startGW: cGW,
          endGW: Math.min(38, cGW + 5),
        }));
      }
    } catch (err: any) {
      console.error('Failed to load FPL data:', err);
      setError(err.message || 'Error connecting to FPL services.');
    } finally {
      setIsLoading(false);
    }
  }, [tournamentMode]);

  const fetchUCL = useCallback(async (forceRefresh = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(forceRefresh ? '/api/ucl?refresh=1' : '/api/ucl');
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'Failed to fetch UCL Fantasy data');

      setUclData(json);

      // Auto detect current or next matchday from UCL events
      const events: FPLEvent[] = json.fpl?.events || [];
      const currentEvent = events.find((e) => e.is_current) || events.find((e) => e.is_next) || events[0];
      if (currentEvent && tournamentMode === 'ucl') {
        const cMD = currentEvent.id;
        setOptions((prev) => ({
          ...prev,
          startGW: cMD,
          endGW: Math.min(8, cMD + 4),
        }));
      }
    } catch (err: any) {
      console.error('Failed to load UCL data:', err);
      setError(err.message || 'Error connecting to UEFA Champions League services.');
    } finally {
      setIsLoading(false);
    }
  }, [tournamentMode]);

  // Load active tournament data
  useEffect(() => {
    if (tournamentMode === 'fpl') {
      if (!fplData) {
        fetchFPL();
      } else {
        // Restore FPL round settings
        const events: FPLEvent[] = fplData.fpl?.events || [];
        const currentEvent = events.find((e) => e.is_current) || events.find((e) => e.is_next) || events[0];
        const cGW = currentEvent ? currentEvent.id : 1;
        setOptions((prev) => ({
          ...prev,
          tournamentMode: 'fpl',
          startGW: cGW,
          endGW: Math.min(38, cGW + 5),
        }));
      }
    } else {
      if (!uclData) {
        fetchUCL();
      } else {
        // Restore UCL round settings
        const events: FPLEvent[] = uclData.fpl?.events || [];
        const currentEvent = events.find((e) => e.is_current) || events.find((e) => e.is_next) || events[0];
        const cMD = currentEvent ? currentEvent.id : 5;
        setOptions((prev) => ({
          ...prev,
          tournamentMode: 'ucl',
          startGW: cMD,
          endGW: Math.min(8, cMD + 4),
        }));
      }
    }
  }, [tournamentMode]);

  const handleTournamentSwitch = (mode: TournamentMode) => {
    if (mode === tournamentMode) return;
    setTournamentMode(mode);
    setOptions((prev) => ({
      ...prev,
      tournamentMode: mode,
      searchQuery: '',
      attackerTeamFilter: 'ALL',
      attackerTierFilter: 'all',
      attackerMinMinutes: 0,
    }));
  };

  const handleRefresh = () => {
    if (tournamentMode === 'fpl') {
      fetchFPL(true);
    } else {
      fetchUCL(true);
    }
  };

  // Find current Gameweek/Matchday ID
  const currentGameweek = useMemo(() => {
    if (!activeData?.fpl?.events) return 1;
    const cur = activeData.fpl.events.find((e) => e.is_current) || activeData.fpl.events.find((e) => e.is_next);
    return cur ? cur.id : 1;
  }, [activeData]);

  // Compute calculated FDR summaries using memoization
  const summaries: TeamFDRSummary[] = useMemo(() => {
    if (!activeData?.fpl?.teams || !activeData?.fpl?.fixtures || !activeData?.fotmob) {
      return [];
    }
    return calculateFDRSummaries(
      activeData.fpl.teams,
      activeData.fpl.fixtures,
      activeData.fotmob.expectedGoals,
      activeData.fotmob.expectedGoalsConceded,
      options
    );
  }, [activeData, options]);

  const isUcl = tournamentMode === 'ucl';

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-mono selection:bg-[#141414] selection:text-[#E4E3E0] flex flex-col antialiased">
      
      {/* Header Bar */}
      <Header
        tournamentMode={tournamentMode}
        setTournamentMode={handleTournamentSwitch}
        lastFetched={activeData?.lastFetched}
        isLiveFotmob={activeData?.fotmob?.source === 'live'}
        isLiveFpl={!!activeData?.fpl?.liveFpl}
        isLoading={isLoading}
        onRefresh={handleRefresh}
        onOpenInfo={() => setIsInfoOpen(true)}
        viewMode={options.viewMode}
        setViewMode={(mode) =>
          setOptions((p) => ({
            ...p,
            viewMode: mode,
            sortBy: mode === 'comparison' ? 'overall' : mode,
          }))
        }
      />

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Loading State */}
        {isLoading && !activeData && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="relative mb-4">
              <div className="w-16 h-16 border-4 border-[#141414]/20 border-t-[#141414] rounded-full animate-spin"></div>
              {isUcl ? (
                <Trophy className="w-6 h-6 text-[#fb8500] absolute inset-0 m-auto" />
              ) : (
                <Activity className="w-6 h-6 text-[#141414] absolute inset-0 m-auto" />
              )}
            </div>
            <h2 className="text-xl font-black text-[#141414] uppercase">
              {isUcl ? 'Fetching FotMob UCL League Phase Data...' : 'Fetching FotMob & FPL Data...'}
            </h2>
            <p className="text-xs text-[#141414]/70 mt-1 max-w-md">
              {isUcl
                ? 'Loading 36 Champions League clubs, FotMob xG/xGC metrics, 144 fixtures, and player underlying stats...'
                : 'Scraping FotMob team expected goals (xG & xGC) and synchronizing Premier League fixture schedule...'}
            </p>
          </div>
        )}

        {/* Error State */}
        {error && !activeData && (
          <div className="bg-[#b7094c]/10 border border-[#b7094c] p-6 text-center max-w-md mx-auto my-12">
            <AlertCircle className="w-10 h-10 text-[#b7094c] mx-auto mb-3" />
            <h3 className="text-base font-bold text-[#141414] uppercase mb-1">Data Synchronization Error</h3>
            <p className="text-xs text-[#b7094c] mb-4">{error}</p>
            <button
              onClick={handleRefresh}
              className="px-4 py-2 bg-[#141414] hover:bg-[#2b2a2a] text-[#E4E3E0] font-bold text-xs transition inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try Again
            </button>
          </div>
        )}

        {/* Main Content when data exists */}
        {activeData && (
          <>
            {options.viewMode === 'attackers' ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setOptions((p) => ({ ...p, viewMode: 'offensive', sortBy: 'offensive' }))}
                    className="px-3 py-1.5 bg-[#D0CFCD] hover:bg-[#141414] hover:text-[#E4E3E0] border border-[#141414] text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <span>{isUcl ? '← Switch to UCL Team FDR Matrix' : '← Switch to Team FDR Matrix'}</span>
                  </button>
                  <span className="text-xs text-[#141414]/70">
                    {isUcl
                      ? 'Showing Champions League player xG+xA/90 from FotMob synced with Matchday schedules'
                      : 'Showing player xG+xA/90 from FotMob synced with team schedules'}
                  </span>
                </div>

                <BestAttackersSection
                  attackers={activeData.attackers?.players || []}
                  teamSummaries={summaries}
                  options={options}
                  setOptions={setOptions}
                  currentGameweek={currentGameweek}
                />
              </div>
            ) : (
              <>
                {/* Quick Insights Cards */}
                <StatSummaryCards
                  summaries={summaries}
                  options={options}
                  onSelectTeam={(s) => setSelectedTeamSummary(s)}
                />

                {/* Quick Banner to Player Attacker Projections */}
                <div className="mb-6 p-3 sm:p-4 bg-[#D0CFCD] border-2 border-[#141414] shadow-[4px_4px_0px_0px_#141414] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="p-1.5 bg-[#141414] text-[#E4E3E0]">
                      <Flame className="w-4 h-4 text-[#fb8500]" />
                    </span>
                    <div>
                      <h4 className="text-xs font-black uppercase text-[#141414]">
                        {isUcl ? 'UCL Best Attackers Section Available' : 'Best Attackers Section Available'}
                      </h4>
                      <p className="text-[11px] text-[#141414]/70 mt-0.5">
                        {isUcl
                          ? 'Calculate player ratings & projected UCL Fantasy points using FotMob xG + xA per 90 and matchday goal projections.'
                          : 'Calculate player ratings & projected FPL points using FotMob xG + xA per 90 and team goal projections.'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setOptions((p) => ({ ...p, viewMode: 'attackers' }))}
                    className="px-3.5 py-1.5 bg-[#141414] text-[#E4E3E0] hover:bg-[#2b2a2a] text-xs font-black uppercase transition flex items-center justify-center gap-1.5 shrink-0 border border-[#141414]"
                  >
                    <span>{isUcl ? 'Explore UCL Attackers' : 'Explore Best Attackers'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Filter & Controls Toolbar */}
                <FDRControls
                  options={options}
                  setOptions={setOptions}
                  currentGameweek={currentGameweek}
                />

                {/* Interactive FDR Matrix Table */}
                <FDRTable
                  summaries={summaries}
                  options={options}
                  setOptions={setOptions}
                  currentGameweek={currentGameweek}
                  onSelectTeam={(s) => setSelectedTeamSummary(s)}
                />
              </>
            )}
          </>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-[#D0CFCD] border-t border-[#141414] py-4 px-4 text-center text-[#141414] text-xs font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            {isUcl ? (
              <>
                UCL Fantasy xG & xGC Fixture Difficulty Rating Model • Data powered by <strong>FotMob</strong> & <strong>UEFA Champions League</strong>
              </>
            ) : (
              <>
                FPL xG & xGC Fixture Difficulty Rating Model • Data powered by <strong>FotMob</strong> & <strong>Fantasy Premier League API</strong>
              </>
            )}
          </div>
          <div className="text-[11px] text-[#141414]/70">
            {isUcl ? 'Optimized for UCL Matchday Planning (36-Team League Phase)' : 'Optimized for FPL Gameweek Planning'}
          </div>
        </div>
      </footer>

      {/* Modals */}
      <TeamDetailModal
        summary={selectedTeamSummary}
        onClose={() => setSelectedTeamSummary(null)}
        options={options}
      />

      <InfoGuideModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
      />

    </div>
  );
}
