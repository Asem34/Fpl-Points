import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// Comprehensive mapping of Premier League team names / aliases to standard FPL short codes
const TEAM_NAME_ALIASES: Record<string, string> = {
  'arsenal': 'ARS',
  'aston villa': 'AVL',
  'bournemouth': 'BOU',
  'brentford': 'BRE',
  'brighton': 'BHA',
  'brighton & hove albion': 'BHA',
  'chelsea': 'CHE',
  'crystal palace': 'CRY',
  'everton': 'EVE',
  'fulham': 'FUL',
  'ipswich': 'IPS',
  'ipswich town': 'IPS',
  'leicester': 'LEI',
  'leicester city': 'LEI',
  'liverpool': 'LIV',
  'man city': 'MCI',
  'manchester city': 'MCI',
  'man utd': 'MUN',
  'manchester united': 'MUN',
  'manchester utd': 'MUN',
  'newcastle': 'NEW',
  'newcastle united': 'NEW',
  'nottm forest': 'NFO',
  'nottingham forest': 'NFO',
  'nottingham': 'NFO',
  'southampton': 'SOU',
  'tottenham': 'TOT',
  'tottenham hotspur': 'TOT',
  'spurs': 'TOT',
  'west ham': 'WHU',
  'west ham united': 'WHU',
  'wolves': 'WOL',
  'wolverhampton': 'WOL',
  'wolverhampton wanderers': 'WOL',
};

// Default fallback FotMob PL team xG and xGC metrics (per 38-game scale / 2024-25 Premier League baseline)
const FALLBACK_FOTMOB_STATS: {
  xg: Record<string, { value: number; matches: number; rank: number }>;
  xgc: Record<string, { value: number; matches: number; rank: number }>;
} = {
  xg: {
    'MCI': { value: 82.4, matches: 38, rank: 1 },
    'LIV': { value: 79.1, matches: 38, rank: 2 },
    'ARS': { value: 76.5, matches: 38, rank: 3 },
    'CHE': { value: 68.2, matches: 38, rank: 4 },
    'TOT': { value: 67.4, matches: 38, rank: 5 },
    'NEW': { value: 65.8, matches: 38, rank: 6 },
    'AVL': { value: 62.1, matches: 38, rank: 7 },
    'MUN': { value: 58.4, matches: 38, rank: 8 },
    'BHA': { value: 56.9, matches: 38, rank: 9 },
    'FUL': { value: 54.2, matches: 38, rank: 10 },
    'BRE': { value: 53.0, matches: 38, rank: 11 },
    'WHU': { value: 51.5, matches: 38, rank: 12 },
    'CRY': { value: 50.1, matches: 38, rank: 13 },
    'BOU': { value: 49.6, matches: 38, rank: 14 },
    'EVE': { value: 46.8, matches: 38, rank: 15 },
    'NFO': { value: 45.2, matches: 38, rank: 16 },
    'WOL': { value: 44.1, matches: 38, rank: 17 },
    'LEI': { value: 41.5, matches: 38, rank: 18 },
    'IPS': { value: 39.8, matches: 38, rank: 19 },
    'SOU': { value: 37.2, matches: 38, rank: 20 },
  },
  xgc: {
    'ARS': { value: 30.8, matches: 38, rank: 1 },
    'MCI': { value: 35.2, matches: 38, rank: 2 },
    'LIV': { value: 38.6, matches: 38, rank: 3 },
    'EVE': { value: 47.1, matches: 38, rank: 4 },
    'NEW': { value: 48.5, matches: 38, rank: 5 },
    'CHE': { value: 50.2, matches: 38, rank: 6 },
    'AVL': { value: 51.8, matches: 38, rank: 7 },
    'MUN': { value: 52.4, matches: 38, rank: 8 },
    'CRY': { value: 53.1, matches: 38, rank: 9 },
    'FUL': { value: 54.0, matches: 38, rank: 10 },
    'BHA': { value: 55.3, matches: 38, rank: 11 },
    'BOU': { value: 56.2, matches: 38, rank: 12 },
    'TOT': { value: 57.9, matches: 38, rank: 13 },
    'NFO': { value: 58.8, matches: 38, rank: 14 },
    'WHU': { value: 61.4, matches: 38, rank: 15 },
    'BRE': { value: 63.2, matches: 38, rank: 16 },
    'WOL': { value: 65.0, matches: 38, rank: 17 },
    'LEI': { value: 68.4, matches: 38, rank: 18 },
    'IPS': { value: 71.2, matches: 38, rank: 19 },
    'SOU': { value: 74.5, matches: 38, rank: 20 },
  }
};

function extractNextData(html: string): any | null {
  const match = html.match(/<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i);
  if (!match || !match[1]) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

const UCL_SHORT_CODES_BY_ID: Record<number, string> = {
  9847: 'PSG',
  8633: 'RMA',
  9825: 'ARS',
  10171: 'COM',
  8634: 'BAR',
  10252: 'AVL',
  8456: 'MCI',
  8650: 'LIV',
  8342: 'BRU',
  9768: 'SCP',
  8603: 'BET',
  9789: 'BVB',
  9823: 'BAY',
  10269: 'STU',
  8636: 'INT',
  9977: 'LAS',
  10260: 'MUN',
  8637: 'GAL',
  8695: 'FEN',
  8686: 'ROM',
  9728: 'SHA',
  8478: 'VIK',
  9906: 'ATM',
  8640: 'PSV',
  8402: 'BOD',
  9773: 'POR',
  9875: 'NAP',
  10205: 'VIL',
  8563: 'AEK',
  178475: 'RBL',
  951893: 'SAB',
  10235: 'FEY',
  8588: 'LEN',
  7787: 'SLA',
  8639: 'LIL',
  6019: 'SLO',
  8455: 'CHE',
  8586: 'TOT',
  10261: 'NEW',
  8178: 'LEV',
  8564: 'MIL',
  9885: 'JUV',
  9790: 'ATA',
  9772: 'BEN',
  9829: 'MON',
  9748: 'LYO',
  8592: 'MAR',
  8593: 'AJA',
  9925: 'CEL',
  8548: 'RAN',
  8315: 'ATH',
  8668: 'SAL',
  8678: 'DIN',
  10214: 'CRV',
  7955: 'SPA',
  10192: 'YBO',
};

const UCL_SHORT_CODES_BY_NAME: Record<string, string> = {
  'paris saint-germain': 'PSG',
  'real madrid': 'RMA',
  'arsenal': 'ARS',
  'como': 'COM',
  'barcelona': 'BAR',
  'aston villa': 'AVL',
  'manchester city': 'MCI',
  'man city': 'MCI',
  'liverpool': 'LIV',
  'club brugge': 'BRU',
  'sporting cp': 'SCP',
  'real betis': 'BET',
  'borussia dortmund': 'BVB',
  'dortmund': 'BVB',
  'bayern münchen': 'BAY',
  'bayern munich': 'BAY',
  'vfb stuttgart': 'STU',
  'inter': 'INT',
  'internazionale': 'INT',
  'lask': 'LAS',
  'manchester united': 'MUN',
  'man united': 'MUN',
  'galatasaray': 'GAL',
  'fenerbahçe': 'FEN',
  'fenerbahce': 'FEN',
  'roma': 'ROM',
  'shakhtar donetsk': 'SHA',
  'viking': 'VIK',
  'atlético madrid': 'ATM',
  'atletico madrid': 'ATM',
  'psv eindhoven': 'PSV',
  'bodø/glimt': 'BOD',
  'bodo/glimt': 'BOD',
  'fc porto': 'POR',
  'napoli': 'NAP',
  'villarreal': 'VIL',
  'aek athens': 'AEK',
  'rb leipzig': 'RBL',
  'sabah fk': 'SAB',
  'feyenoord': 'FEY',
  'lens': 'LEN',
  'slavia prague': 'SLA',
  'lille': 'LIL',
  'slovan bratislava': 'SLO',
};

function getUclShortCode(teamId: number | string, teamName: string, fotmobShortName?: string): string {
  const numericId = typeof teamId === 'string' ? parseInt(teamId, 10) : teamId;
  if (numericId && UCL_SHORT_CODES_BY_ID[numericId]) {
    return UCL_SHORT_CODES_BY_ID[numericId];
  }
  const cleanName = (teamName || '').toLowerCase().trim();
  if (cleanName && UCL_SHORT_CODES_BY_NAME[cleanName]) {
    return UCL_SHORT_CODES_BY_NAME[cleanName];
  }
  const cleanShort = (fotmobShortName || '').toLowerCase().trim();
  if (cleanShort && UCL_SHORT_CODES_BY_NAME[cleanShort]) {
    return UCL_SHORT_CODES_BY_NAME[cleanShort];
  }
  if (fotmobShortName && fotmobShortName.trim().length > 0 && fotmobShortName.trim().length <= 3) {
    return fotmobShortName.trim().toUpperCase();
  }
  const stripped = (teamName || fotmobShortName || 'UCL')
    .replace(/^(FC|FK|VfB|RB|SC|AC|AS|SS|CD|Club|Real|Sporting)\s+/i, '')
    .replace(/[^a-zA-Z0-9]/g, '');
  return (stripped || 'UCL').slice(0, 3).toUpperCase();
}

function normalizeTeamName(rawName: string): string {
  const clean = rawName.toLowerCase().replace(/fc/g, '').replace(/[^a-z0-9\s&]/g, '').trim();
  if (TEAM_NAME_ALIASES[clean]) {
    return TEAM_NAME_ALIASES[clean];
  }
  for (const [key, code] of Object.entries(TEAM_NAME_ALIASES)) {
    if (clean.includes(key) || key.includes(clean)) {
      return code;
    }
  }
  return rawName.toUpperCase().slice(0, 3);
}

// Fetch helper with standard Browser User-Agent header
async function fetchWithTimeout(url: string, timeoutMs = 8000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/html, */*',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

// Scrape or fetch FotMob expected goals & expected goals conceded stats plus live Premier League fixtures
async function getFotmobStats() {
  const result = {
    expectedGoals: {} as Record<string, { value: number; matches: number; matchesPlayed: number; perMatch: number; rank: number; teamName: string }>,
    expectedGoalsConceded: {} as Record<string, { value: number; matches: number; matchesPlayed: number; perMatch: number; rank: number; teamName: string }>,
    source: 'fallback' as 'live' | 'fallback',
    lastUpdated: new Date().toISOString(),
    seasonId: '36781',
  };

  try {
    // 1. First extract active season ID from FotMob stats page
    let seasonId = '36781';
    try {
      const statsHtmlRes = await fetchWithTimeout('https://www.fotmob.com/leagues/47/stats/teams/expected_goals_team');
      if (statsHtmlRes.ok) {
        const html = await statsHtmlRes.text();
        const match = html.match(/season\/(\d+)\//);
        if (match && match[1]) {
          seasonId = match[1];
        }
      }
    } catch (e) {
      console.warn('Could not extract seasonId dynamically, using default season 36781');
    }

    result.seasonId = seasonId;

    // 2. Fetch live JSON stats for expected goals and expected goals conceded
    const xgUrl = `https://data.fotmob.com/stats/47/season/${seasonId}/expected_goals_team.json`;
    const xgcUrl = `https://data.fotmob.com/stats/47/season/${seasonId}/expected_goals_conceded_team.json`;

    const [xgRes, xgcRes] = await Promise.all([
      fetchWithTimeout(xgUrl).catch(() => null),
      fetchWithTimeout(xgcUrl).catch(() => null),
    ]);

    if (xgRes && xgRes.ok) {
      const json = await xgRes.json().catch(() => null);
      const list = json?.TopLists?.[0]?.StatList || [];
      list.forEach((item: any) => {
        const teamName = item.ParticipantName || '';
        const code = normalizeTeamName(teamName);
        const val = parseFloat(item.StatValue || 0);
        const matches = parseInt(item.MatchesPlayed || 1, 10) || 1;
        if (code && val > 0) {
          result.expectedGoals[code] = {
            teamName,
            value: val,
            matches,
            matchesPlayed: matches,
            perMatch: val / matches,
            rank: item.Rank || 0,
          };
        }
      });
    }

    if (xgcRes && xgcRes.ok) {
      const json = await xgcRes.json().catch(() => null);
      const list = json?.TopLists?.[0]?.StatList || [];
      list.forEach((item: any) => {
        const teamName = item.ParticipantName || '';
        const code = normalizeTeamName(teamName);
        const val = parseFloat(item.StatValue || 0);
        const matches = parseInt(item.MatchesPlayed || 1, 10) || 1;
        if (code && val > 0) {
          result.expectedGoalsConceded[code] = {
            teamName,
            value: val,
            matches,
            matchesPlayed: matches,
            perMatch: val / matches,
            rank: item.Rank || 0,
          };
        }
      });
    }

    if (Object.keys(result.expectedGoals).length >= 10 && Object.keys(result.expectedGoalsConceded).length >= 10) {
      result.source = 'live';
    }
  } catch (err) {
    console.warn('FotMob live fetch failed, using fallback metrics:', err);
  }

  // Populate any missing team with fallback values
  Object.entries(FALLBACK_FOTMOB_STATS.xg).forEach(([code, data]) => {
    if (!result.expectedGoals[code]) {
      result.expectedGoals[code] = {
        teamName: code,
        value: data.value,
        matches: data.matches,
        matchesPlayed: data.matches,
        perMatch: data.value / data.matches,
        rank: data.rank,
      };
    }
  });

  Object.entries(FALLBACK_FOTMOB_STATS.xgc).forEach(([code, data]) => {
    if (!result.expectedGoalsConceded[code]) {
      result.expectedGoalsConceded[code] = {
        teamName: code,
        value: data.value,
        matches: data.matches,
        matchesPlayed: data.matches,
        perMatch: data.value / data.matches,
        rank: data.rank,
      };
    }
  });

  return result;
}

// Fetch official FPL Bootstrap & Fixtures or Live FotMob Fixtures
async function getFPLData() {
  // Try FPL Live API first
  try {
    const [bootRes, fixRes] = await Promise.all([
      fetchWithTimeout('https://fantasy.premierleague.com/api/bootstrap-static/'),
      fetchWithTimeout('https://fantasy.premierleague.com/api/fixtures/'),
    ]);

    if (bootRes.ok && fixRes.ok) {
      const bootstrap = await bootRes.json();
      const fixtures = await fixRes.json();
      if (Array.isArray(bootstrap.teams) && bootstrap.teams.length >= 18) {
        return { bootstrap, fixtures, liveFpl: true };
      }
    }
  } catch (err) {
    console.warn('FPL official API restricted or unreachable, fetching live Premier League fixtures from FotMob overview:', err);
  }

  // Fetch live Premier League schedule and teams directly from FotMob
  try {
    const overviewRes = await fetchWithTimeout('https://www.fotmob.com/leagues/47/overview/premier-league');
    if (overviewRes.ok) {
      const html = await overviewRes.text();
      const nextData = extractNextData(html);
      if (nextData) {
        const pageProps = nextData?.props?.pageProps;
        const table = pageProps?.table?.[0]?.data?.table?.all || [];
        const allMatches = pageProps?.fixtures?.allMatches || [];

        if (table.length >= 18 && allMatches.length >= 100) {
          const teamIdMap = new Map<string, any>();
          const teams = table.map((t: any, idx: number) => {
            const shortName = normalizeTeamName(t.name || t.shortName);
            const teamObj = {
              id: idx + 1,
              fotmobId: parseInt(t.id, 10),
              name: t.name,
              short_name: shortName,
              code: parseInt(t.id, 10),
              strength: 3,
              strength_overall_home: 1200,
              strength_overall_away: 1250,
              strength_attack_home: 1200,
              strength_attack_away: 1250,
              strength_defence_home: 1200,
              strength_defence_away: 1250,
            };
            teamIdMap.set(t.id.toString(), teamObj);
            teamIdMap.set(t.name.toLowerCase(), teamObj);
            teamIdMap.set(t.shortName.toLowerCase(), teamObj);
            return teamObj;
          });

          // Detect current gameweek from unplayed match index
          let currentGW = 1;
          const unplayedIndex = pageProps?.fixtures?.firstUnplayedMatch?.firstUnplayedMatchIndex;
          if (unplayedIndex !== undefined && allMatches[unplayedIndex]) {
            currentGW = parseInt(allMatches[unplayedIndex].round, 10) || 1;
          } else {
            const firstUnfinished = allMatches.find((m: any) => !m.status?.finished);
            if (firstUnfinished) {
              currentGW = parseInt(firstUnfinished.round, 10) || 1;
            }
          }

          const events = Array.from({ length: 38 }, (_, i) => {
            const gw = i + 1;
            return {
              id: gw,
              name: `Gameweek ${gw}`,
              deadline_time: new Date().toISOString(),
              is_previous: gw === currentGW - 1,
              is_current: gw === currentGW,
              is_next: gw === currentGW + 1,
              finished: gw < currentGW,
            };
          });

          const fixtures = allMatches.map((m: any, idx: number) => {
            const homeTeam = teamIdMap.get(m.home?.id?.toString()) || teamIdMap.get(m.home?.name?.toLowerCase());
            const awayTeam = teamIdMap.get(m.away?.id?.toString()) || teamIdMap.get(m.away?.name?.toLowerCase());
            const gw = parseInt(m.round, 10) || 1;

            return {
              id: parseInt(m.id, 10) || idx + 1,
              event: gw,
              team_h: homeTeam ? homeTeam.id : 0,
              team_a: awayTeam ? awayTeam.id : 0,
              team_h_difficulty: 3,
              team_a_difficulty: 3,
              finished: m.status?.finished || false,
              kickoff_time: m.status?.utcTime || new Date().toISOString(),
              team_h_score: m.status?.scoreStr ? parseInt(m.status.scoreStr.split('-')[0], 10) : null,
              team_a_score: m.status?.scoreStr ? parseInt(m.status.scoreStr.split('-')[1], 10) : null,
            };
          });

          return {
            bootstrap: { teams, events },
            fixtures,
            liveFpl: true,
          };
        }
      }
    }
  } catch (err) {
    console.warn('Failed to scrape FotMob overview fixtures:', err);
  }

  // Fallback if all external networks fail
  const mockTeams = Object.keys(FALLBACK_FOTMOB_STATS.xg).map((code, idx) => ({
    id: idx + 1,
    name: code,
    short_name: code,
    code: 100 + idx,
    strength: 3,
    strength_overall_home: 1200,
    strength_overall_away: 1250,
    strength_attack_home: 1200,
    strength_attack_away: 1250,
    strength_defence_home: 1200,
    strength_defence_away: 1250,
  }));

  const mockEvents = Array.from({ length: 38 }, (_, i) => ({
    id: i + 1,
    name: `Gameweek ${i + 1}`,
    deadline_time: new Date().toISOString(),
    is_previous: i < 1,
    is_current: i === 1,
    is_next: i === 2,
    finished: i < 1,
  }));

  const mockFixtures: any[] = [];
  let fixtureId = 1;
  for (let gw = 1; gw <= 38; gw++) {
    for (let i = 0; i < 10; i++) {
      const homeIdx = (i + gw) % 20;
      const awayIdx = (19 - i + gw) % 20;
      if (homeIdx !== awayIdx) {
        mockFixtures.push({
          id: fixtureId++,
          event: gw,
          team_h: homeIdx + 1,
          team_a: awayIdx + 1,
          team_h_difficulty: 3,
          team_a_difficulty: 3,
          finished: gw < 2,
          kickoff_time: new Date().toISOString(),
          team_h_score: null,
          team_a_score: null,
        });
      }
    }
  }

  return {
    bootstrap: { teams: mockTeams, events: mockEvents },
    fixtures: mockFixtures,
    liveFpl: false,
  };
}

// Fallback top Premier League attackers in case of external network timeout
const FALLBACK_PREMIER_LEAGUE_ATTACKERS = [
  { id: 737066, name: 'Erling Haaland', teamName: 'Manchester City', teamCode: 'MCI', teamColor: '#69A8D8', xgXaPer90: 0.96, goalsAssistsPer90: 1.0, minutesPlayed: 360, matchesPlayed: 4, rank: 1, countryCode: 'NOR', positions: [115] },
  { id: 815006, name: 'Phil Foden', teamName: 'Manchester City', teamCode: 'MCI', teamColor: '#69A8D8', xgXaPer90: 1.02, goalsAssistsPer90: 0.82, minutesPlayed: 219, matchesPlayed: 4, rank: 2, countryCode: 'ENG', positions: [86, 115] },
  { id: 961995, name: 'Bukayo Saka', teamName: 'Arsenal', teamCode: 'ARS', teamColor: '#EF0107', xgXaPer90: 0.88, goalsAssistsPer90: 0.80, minutesPlayed: 337, matchesPlayed: 4, rank: 3, countryCode: 'ENG', positions: [85] },
  { id: 422685, name: 'Bruno Fernandes', teamName: 'Manchester United', teamCode: 'MUN', teamColor: '#DA291C', xgXaPer90: 0.85, goalsAssistsPer90: 0.75, minutesPlayed: 360, matchesPlayed: 4, rank: 4, countryCode: 'POR', positions: [85, 86] },
  { id: 923312, name: 'Bryan Mbeumo', teamName: 'Manchester United', teamCode: 'MUN', teamColor: '#DA291C', xgXaPer90: 0.84, goalsAssistsPer90: 0.75, minutesPlayed: 360, matchesPlayed: 4, rank: 5, countryCode: 'CMR', positions: [85, 115] },
  { id: 1104053, name: 'Rayan Cherki', teamName: 'Manchester City', teamCode: 'MCI', teamColor: '#69A8D8', xgXaPer90: 0.82, goalsAssistsPer90: 0.65, minutesPlayed: 220, matchesPlayed: 4, rank: 6, countryCode: 'FRA', positions: [86] },
  { id: 690107, name: 'Alexander Isak', teamName: 'Liverpool', teamCode: 'LIV', teamColor: '#C8102E', xgXaPer90: 0.77, goalsAssistsPer90: 0.81, minutesPlayed: 334, matchesPlayed: 4, rank: 7, countryCode: 'SWE', positions: [115] },
  { id: 568341, name: 'Martin Ødegaard', teamName: 'Arsenal', teamCode: 'ARS', teamColor: '#EF0107', xgXaPer90: 0.67, goalsAssistsPer90: 0.58, minutesPlayed: 309, matchesPlayed: 4, rank: 8, countryCode: 'NOR', positions: [86] },
  { id: 1047129, name: 'Morgan Rogers', teamName: 'Chelsea', teamCode: 'CHE', teamColor: '#034694', xgXaPer90: 0.66, goalsAssistsPer90: 0.52, minutesPlayed: 349, matchesPlayed: 4, rank: 9, countryCode: 'ENG', positions: [85] },
  { id: 1017300, name: 'Cole Palmer', teamName: 'Chelsea', teamCode: 'CHE', teamColor: '#034694', xgXaPer90: 0.68, goalsAssistsPer90: 0.76, minutesPlayed: 353, matchesPlayed: 4, rank: 10, countryCode: 'ENG', positions: [85, 86] },
  { id: 860920, name: 'Edward Nketiah', teamName: 'Crystal Palace', teamCode: 'CRY', teamColor: '#1B458F', xgXaPer90: 0.90, goalsAssistsPer90: 0.54, minutesPlayed: 168, matchesPlayed: 3, rank: 11, countryCode: 'ENG', positions: [115] },
  { id: 1398392, name: 'Thierno Barry', teamName: 'Everton', teamCode: 'EVE', teamColor: '#003399', xgXaPer90: 0.85, goalsAssistsPer90: 0.55, minutesPlayed: 329, matchesPlayed: 4, rank: 12, countryCode: 'FRA', positions: [115] },
  { id: 987654, name: 'Mohamed Salah', teamName: 'Liverpool', teamCode: 'LIV', teamColor: '#C8102E', xgXaPer90: 0.86, goalsAssistsPer90: 0.85, minutesPlayed: 360, matchesPlayed: 4, rank: 13, countryCode: 'EGY', positions: [85] },
  { id: 789123, name: 'Heung-min Son', teamName: 'Tottenham Hotspur', teamCode: 'TOT', teamColor: '#132257', xgXaPer90: 0.72, goalsAssistsPer90: 0.70, minutesPlayed: 350, matchesPlayed: 4, rank: 14, countryCode: 'KOR', positions: [85, 115] },
  { id: 823456, name: 'Ollie Watkins', teamName: 'Aston Villa', teamCode: 'AVL', teamColor: '#95BFE5', xgXaPer90: 0.74, goalsAssistsPer90: 0.72, minutesPlayed: 340, matchesPlayed: 4, rank: 15, countryCode: 'ENG', positions: [115] },
  { id: 912345, name: 'Nicolas Jackson', teamName: 'Aston Villa', teamCode: 'AVL', teamColor: '#95BFE5', xgXaPer90: 0.62, goalsAssistsPer90: 0.60, minutesPlayed: 201, matchesPlayed: 3, rank: 16, countryCode: 'SEN', positions: [115] },
  { id: 934567, name: 'Dominic Solanke', teamName: 'Tottenham Hotspur', teamCode: 'TOT', teamColor: '#132257', xgXaPer90: 0.65, goalsAssistsPer90: 0.58, minutesPlayed: 310, matchesPlayed: 4, rank: 17, countryCode: 'ENG', positions: [115] },
  { id: 945678, name: 'Kai Havertz', teamName: 'Arsenal', teamCode: 'ARS', teamColor: '#EF0107', xgXaPer90: 0.60, goalsAssistsPer90: 0.55, minutesPlayed: 320, matchesPlayed: 4, rank: 18, countryCode: 'GER', positions: [115] },
  { id: 956789, name: 'Matheus Cunha', teamName: 'Manchester United', teamCode: 'MUN', teamColor: '#DA291C', xgXaPer90: 0.58, goalsAssistsPer90: 0.52, minutesPlayed: 320, matchesPlayed: 4, rank: 19, countryCode: 'BRA', positions: [115] },
  { id: 967890, name: 'Cody Gakpo', teamName: 'Liverpool', teamCode: 'LIV', teamColor: '#C8102E', xgXaPer90: 0.64, goalsAssistsPer90: 0.55, minutesPlayed: 280, matchesPlayed: 4, rank: 20, countryCode: 'NED', positions: [85, 115] },
  { id: 978901, name: 'João Pedro', teamName: 'Chelsea', teamCode: 'CHE', teamColor: '#034694', xgXaPer90: 0.63, goalsAssistsPer90: 0.58, minutesPlayed: 310, matchesPlayed: 4, rank: 21, countryCode: 'BRA', positions: [115] },
  { id: 989012, name: 'Dominik Szoboszlai', teamName: 'Liverpool', teamCode: 'LIV', teamColor: '#C8102E', xgXaPer90: 0.55, goalsAssistsPer90: 0.50, minutesPlayed: 340, matchesPlayed: 4, rank: 22, countryCode: 'HUN', positions: [85, 86] },
  { id: 990123, name: 'Chris Wood', teamName: 'Nottingham Forest', teamCode: 'NFO', teamColor: '#DD0000', xgXaPer90: 0.61, goalsAssistsPer90: 0.59, minutesPlayed: 330, matchesPlayed: 4, rank: 23, countryCode: 'NZL', positions: [115] },
  { id: 1001234, name: 'Jarrod Bowen', teamName: 'West Ham', teamCode: 'WHU', teamColor: '#7A263A', xgXaPer90: 0.59, goalsAssistsPer90: 0.55, minutesPlayed: 350, matchesPlayed: 4, rank: 24, countryCode: 'ENG', positions: [85, 115] },
];

// Scrape or fetch FotMob expected goals + expected assists per 90 stats for players
async function getFotmobAttackers(seasonId = '36781') {
  const result = {
    players: [] as any[],
    source: 'fallback' as 'live' | 'fallback',
    lastUpdated: new Date().toISOString(),
    statName: '_expected_goals_and_expected_assists_per_90',
    url: `https://www.fotmob.com/leagues/47/stats/season/${seasonId}/players/_expected_goals_and_expected_assists_per_90/premier-league-players`,
  };

  try {
    // 1. Fetch live JSON data from FotMob stats endpoint
    const jsonUrl = `https://data.fotmob.com/stats/47/season/${seasonId}/_expected_goals_and_expected_assists_per_90.json`;
    const res = await fetchWithTimeout(jsonUrl, 7000);
    if (res.ok) {
      const json = await res.json();
      const list = json?.TopLists?.[0]?.StatList || [];
      if (Array.isArray(list) && list.length > 0) {
        result.players = list.map((item: any) => {
          const teamName = item.TeamName || '';
          const teamCode = normalizeTeamName(teamName);
          return {
            id: item.ParticiantId || item.id || 0,
            name: item.ParticipantName || item.name || '',
            teamName,
            teamCode,
            teamColor: item.TeamColor || '#141414',
            xgXaPer90: parseFloat(item.StatValue || 0),
            goalsAssistsPer90: parseFloat(item.SubStatValue || 0),
            minutesPlayed: parseInt(item.MinutesPlayed || 0, 10),
            matchesPlayed: parseInt(item.MatchesPlayed || 1, 10),
            rank: parseInt(item.Rank || 0, 10),
            countryCode: item.ParticipantCountryCode || '',
            positions: item.Positions || [],
          };
        });
        result.source = 'live';
        return result;
      }
    }
  } catch (err) {
    console.warn('Live FotMob player stats JSON fetch failed, attempting webpage scrape:', err);
  }

  // 2. Fallback to scraping the user-specified HTML URL
  try {
    const pageUrl = `https://www.fotmob.com/leagues/47/stats/season/${seasonId}/players/_expected_goals_and_expected_assists_per_90/premier-league-players`;
    const pageRes = await fetchWithTimeout(pageUrl, 7000);
    if (pageRes.ok) {
      const html = await pageRes.text();
      const nextData = extractNextData(html);
      if (nextData) {
        const statsData = nextData?.props?.pageProps?.data?.statsData || [];
        if (Array.isArray(statsData) && statsData.length > 0) {
          result.players = statsData.map((item: any) => {
            const teamName = item.teamName || '';
            const teamCode = normalizeTeamName(teamName);
            return {
              id: item.id || 0,
              name: item.name || '',
              teamName,
              teamCode,
              teamColor: '#141414',
              xgXaPer90: parseFloat(item.statValue?.value || 0),
              goalsAssistsPer90: parseFloat(item.substatValue?.value || 0),
              minutesPlayed: parseInt(item.minutesPlayed || 0, 10),
              matchesPlayed: parseInt(item.matchesPlayed || 1, 10),
              rank: parseInt(item.rank || 0, 10),
              countryCode: item.countryCode || '',
              positions: item.position ? [item.position] : [],
            };
          });
          result.source = 'live';
          return result;
        }
      }
    }
  } catch (err) {
    console.warn('Scraping FotMob player stats page failed:', err);
  }

  // 3. Fallback to rich baseline Premier League attackers
  result.players = FALLBACK_PREMIER_LEAGUE_ATTACKERS;
  return result;
}

// Main API route to get full FDR and FotMob stat comparison
app.get('/api/fdr', async (req, res) => {
  try {
    const [fotmob, fpl] = await Promise.all([
      getFotmobStats(),
      getFPLData(),
    ]);

    const attackers = await getFotmobAttackers(fotmob.seasonId || '36781');

    res.json({
      success: true,
      fotmob,
      attackers,
      fpl: {
        teams: fpl.bootstrap.teams,
        events: fpl.bootstrap.events,
        fixtures: fpl.fixtures,
        liveFpl: fpl.liveFpl,
      },
      lastFetched: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error handling /api/fdr:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch fixture difficulty data',
    });
  }
});

// Dedicated API endpoint for best attackers
app.get('/api/attackers', async (req, res) => {
  try {
    const fotmob = await getFotmobStats();
    const attackers = await getFotmobAttackers(fotmob.seasonId || '36781');
    res.json({
      success: true,
      attackers,
      lastFetched: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error handling /api/attackers:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch player stats',
    });
  }
});

// ==========================================
// UEFA CHAMPIONS LEAGUE (UCL FANTASY) MODULE
// ==========================================

const UCL_SEASON_ID = '47760';

const FALLBACK_UCL_TEAMS = [
  { id: 9847, name: 'Paris Saint-Germain', shortName: 'PSG' },
  { id: 10252, name: 'Aston Villa', shortName: 'Aston Villa' },
  { id: 8650, name: 'Liverpool', shortName: 'Liverpool' },
  { id: 8633, name: 'Real Madrid', shortName: 'Real Madrid' },
  { id: 8603, name: 'Real Betis', shortName: 'Real Betis' },
  { id: 10269, name: 'VfB Stuttgart', shortName: 'VfB Stuttgart' },
  { id: 9825, name: 'Arsenal', shortName: 'Arsenal' },
  { id: 8634, name: 'Barcelona', shortName: 'Barcelona' },
  { id: 10171, name: 'Como', shortName: 'Como' },
  { id: 8456, name: 'Manchester City', shortName: 'Man City' },
  { id: 8342, name: 'Club Brugge', shortName: 'Club Brugge' },
  { id: 9768, name: 'Sporting CP', shortName: 'Sporting CP' },
  { id: 9789, name: 'Borussia Dortmund', shortName: 'Dortmund' },
  { id: 9823, name: 'Bayern München', shortName: 'Bayern München' },
  { id: 8686, name: 'Roma', shortName: 'Roma' },
  { id: 9906, name: 'Atlético Madrid', shortName: 'Atlético Madrid' },
  { id: 9728, name: 'Shakhtar Donetsk', shortName: 'Shakhtar Donetsk' },
  { id: 8640, name: 'PSV Eindhoven', shortName: 'PSV Eindhoven' },
  { id: 10205, name: 'Villarreal', shortName: 'Villarreal' },
  { id: 8636, name: 'Inter', shortName: 'Inter' },
  { id: 10260, name: 'Manchester United', shortName: 'Man United' },
  { id: 9875, name: 'Napoli', shortName: 'Napoli' },
  { id: 8637, name: 'Galatasaray', shortName: 'Galatasaray' },
  { id: 9977, name: 'LASK', shortName: 'LASK' },
  { id: 951893, name: 'Sabah FK', shortName: 'Sabah FK' },
  { id: 10235, name: 'Feyenoord', shortName: 'Feyenoord' },
  { id: 8588, name: 'Lens', shortName: 'Lens' },
  { id: 8402, name: 'Bodø/Glimt', shortName: 'Bodø/Glimt' },
  { id: 8563, name: 'AEK Athens', shortName: 'AEK Athens' },
  { id: 178475, name: 'RB Leipzig', shortName: 'RB Leipzig' },
  { id: 8695, name: 'Fenerbahçe', shortName: 'Fenerbahçe' },
  { id: 7787, name: 'Slavia Prague', shortName: 'Slavia Prague' },
  { id: 8478, name: 'Viking', shortName: 'Viking' },
  { id: 9773, name: 'FC Porto', shortName: 'FC Porto' },
  { id: 8639, name: 'Lille', shortName: 'Lille' },
  { id: 6019, name: 'Slovan Bratislava', shortName: 'Slovan Bratislava' },
];

const FALLBACK_UCL_ATTACKERS = [
  { id: 690230, name: 'Lautaro Martínez', teamName: 'Inter', teamCode: 'INT', teamId: 8636, xgXaPer90: 2.06, goalsAssistsPer90: 1.5, minutesPlayed: 180, matchesPlayed: 2, rank: 1, countryCode: 'ARG', positions: [106] },
  { id: 1253890, name: 'Arda Güler', teamName: 'Real Madrid', teamCode: 'RMA', teamId: 8633, xgXaPer90: 1.96, goalsAssistsPer90: 2.48, minutesPlayed: 109, matchesPlayed: 2, rank: 2, countryCode: 'TUR', positions: [85] },
  { id: 750027, name: 'Brahim Díaz', teamName: 'Real Madrid', teamCode: 'RMA', teamId: 8633, xgXaPer90: 1.93, goalsAssistsPer90: 1.98, minutesPlayed: 91, matchesPlayed: 2, rank: 3, countryCode: 'MAR', positions: [83] },
  { id: 448540, name: 'Serhou Guirassy', teamName: 'Borussia Dortmund', teamCode: 'BVB', teamId: 9789, xgXaPer90: 1.88, goalsAssistsPer90: 1.71, minutesPlayed: 210, matchesPlayed: 3, rank: 4, countryCode: 'GUI', positions: [105] },
  { id: 881771, name: 'Ferrán Torres', teamName: 'Barcelona', teamCode: 'BAR', teamId: 8634, xgXaPer90: 1.79, goalsAssistsPer90: 1.72, minutesPlayed: 157, matchesPlayed: 3, rank: 5, countryCode: 'ESP', positions: [115] },
  { id: 737066, name: 'Erling Haaland', teamName: 'Manchester City', teamCode: 'MCI', teamId: 8456, xgXaPer90: 1.72, goalsAssistsPer90: 1.33, minutesPlayed: 270, matchesPlayed: 3, rank: 6, countryCode: 'NOR', positions: [104] },
  { id: 724495, name: 'Kylian Mbappé', teamName: 'Real Madrid', teamCode: 'RMA', teamId: 8633, xgXaPer90: 1.68, goalsAssistsPer90: 1.25, minutesPlayed: 216, matchesPlayed: 3, rank: 7, countryCode: 'FRA', positions: [108] },
  { id: 361771, name: 'Harry Kane', teamName: 'Bayern München', teamCode: 'BAY', teamId: 9823, xgXaPer90: 1.65, goalsAssistsPer90: 1.70, minutesPlayed: 265, matchesPlayed: 3, rank: 8, countryCode: 'ENG', positions: [104] },
  { id: 1045209, name: 'Vinícius Júnior', teamName: 'Real Madrid', teamCode: 'RMA', teamId: 8633, xgXaPer90: 1.54, goalsAssistsPer90: 1.45, minutesPlayed: 250, matchesPlayed: 3, rank: 9, countryCode: 'BRA', positions: [107] },
  { id: 1475141, name: 'Lamine Yamal', teamName: 'Barcelona', teamCode: 'BAR', teamId: 8634, xgXaPer90: 1.48, goalsAssistsPer90: 1.20, minutesPlayed: 240, matchesPlayed: 3, rank: 10, countryCode: 'ESP', positions: [107] },
  { id: 292462, name: 'Mohamed Salah', teamName: 'Liverpool', teamCode: 'LIV', teamId: 8650, xgXaPer90: 1.42, goalsAssistsPer90: 1.35, minutesPlayed: 260, matchesPlayed: 3, rank: 11, countryCode: 'EGY', positions: [107] },
  { id: 863321, name: 'Viktor Gyökeres', teamName: 'Sporting CP', teamCode: 'SCP', teamId: 9768, xgXaPer90: 1.38, goalsAssistsPer90: 1.40, minutesPlayed: 270, matchesPlayed: 3, rank: 12, countryCode: 'SWE', positions: [104] },
  { id: 1037597, name: 'Bukayo Saka', teamName: 'Arsenal', teamCode: 'ARS', teamId: 9825, xgXaPer90: 1.34, goalsAssistsPer90: 1.15, minutesPlayed: 255, matchesPlayed: 3, rank: 13, countryCode: 'ENG', positions: [107] },
  { id: 181276, name: 'Robert Lewandowski', teamName: 'Barcelona', teamCode: 'BAR', teamId: 8634, xgXaPer90: 1.31, goalsAssistsPer90: 1.25, minutesPlayed: 235, matchesPlayed: 3, rank: 14, countryCode: 'POL', positions: [104] },
];

let cachedUclStats: any = null;
let lastUclStatsFetch = 0;

let cachedUclOverview: any = null;
let lastUclOverviewFetch = 0;

let cachedUclAttackers: any = null;
let lastUclAttackersFetch = 0;

// Fetch UCL team xG and xGC metrics from FotMob
async function getFotmobUclStats(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedUclStats && now - lastUclStatsFetch < 5 * 60 * 1000) {
    return cachedUclStats;
  }

  const expectedGoals: Record<string, any> = {};
  const expectedGoalsConceded: Record<string, any> = {};

  let seasonId = UCL_SEASON_ID;
  try {
    const statsHtmlRes = await fetchWithTimeout('https://www.fotmob.com/leagues/42/stats/teams/expected_goals_team', 6000);
    if (statsHtmlRes.ok) {
      const html = await statsHtmlRes.text();
      const match = html.match(/season\/(\d+)\//);
      if (match && match[1]) {
        seasonId = match[1];
      }
    }
  } catch {
    // Use default UCL_SEASON_ID
  }

  try {
    const [xgRes, xgcRes] = await Promise.all([
      fetchWithTimeout(`https://data.fotmob.com/stats/42/season/${seasonId}/expected_goals_team.json`, 7000),
      fetchWithTimeout(`https://data.fotmob.com/stats/42/season/${seasonId}/expected_goals_conceded_team.json`, 7000),
    ]);

    if (xgRes.ok && xgcRes.ok) {
      const xgJson = await xgRes.json();
      const xgcJson = await xgcRes.json();

      const xgList = xgJson.TopLists?.[0]?.StatList || [];
      const xgcList = xgcJson.TopLists?.[0]?.StatList || [];

      xgList.forEach((item: any) => {
        const teamId = parseInt(String(item.TeamId || 0), 10);
        const teamName = item.ParticipantName || '';
        const shortName = getUclShortCode(teamId, teamName);
        const matches = parseInt(item.MatchesPlayed || item.StatValueCount || 3, 10) || 3;
        const statVal = parseFloat(item.StatValue || 0);
        const perMatch = parseFloat((statVal / matches).toFixed(2));
        const statObj = {
          teamId,
          teamName,
          shortName,
          value: statVal,
          statValue: statVal,
          matchesPlayed: matches,
          perMatch,
          rank: parseInt(item.Rank || 0, 10),
        };
        expectedGoals[shortName] = statObj;
        expectedGoals[teamName] = statObj;
        expectedGoals[String(teamId)] = statObj;
      });

      xgcList.forEach((item: any) => {
        const teamId = parseInt(String(item.TeamId || 0), 10);
        const teamName = item.ParticipantName || '';
        const shortName = getUclShortCode(teamId, teamName);
        const matches = parseInt(item.MatchesPlayed || item.StatValueCount || 3, 10) || 3;
        const statVal = parseFloat(item.StatValue || 0);
        const perMatch = parseFloat((statVal / matches).toFixed(2));
        const statObj = {
          teamId,
          teamName,
          shortName,
          value: statVal,
          statValue: statVal,
          matchesPlayed: matches,
          perMatch,
          rank: parseInt(item.Rank || 0, 10),
        };
        expectedGoalsConceded[shortName] = statObj;
        expectedGoalsConceded[teamName] = statObj;
        expectedGoalsConceded[String(teamId)] = statObj;
      });

      cachedUclStats = {
        seasonId,
        leagueId: 42,
        lastUpdated: new Date().toISOString(),
        source: 'live',
        expectedGoals,
        expectedGoalsConceded,
      };
      lastUclStatsFetch = now;
      return cachedUclStats;
    }
  } catch (err) {
    console.warn('Failed to fetch live FotMob UCL team stats:', err);
  }

  // Fallback defaults for UCL
  FALLBACK_UCL_TEAMS.forEach((team, idx) => {
    const shortName = getUclShortCode(team.id, team.name, team.shortName);
    const xgPerMatch = parseFloat((2.3 - (idx * 0.04)).toFixed(2));
    const xgcPerMatch = parseFloat((0.8 + (idx * 0.04)).toFixed(2));
    const statObjXg = {
      teamId: team.id,
      teamName: team.name,
      shortName,
      value: xgPerMatch * 3,
      statValue: xgPerMatch * 3,
      matchesPlayed: 3,
      perMatch: xgPerMatch,
      rank: idx + 1,
    };
    const statObjXgc = {
      teamId: team.id,
      teamName: team.name,
      shortName,
      value: xgcPerMatch * 3,
      statValue: xgcPerMatch * 3,
      matchesPlayed: 3,
      perMatch: xgcPerMatch,
      rank: idx + 1,
    };
    expectedGoals[shortName] = statObjXg;
    expectedGoals[team.name] = statObjXg;
    expectedGoals[String(team.id)] = statObjXg;

    expectedGoalsConceded[shortName] = statObjXgc;
    expectedGoalsConceded[team.name] = statObjXgc;
    expectedGoalsConceded[String(team.id)] = statObjXgc;
  });

  cachedUclStats = {
    seasonId,
    leagueId: 42,
    lastUpdated: new Date().toISOString(),
    source: 'fallback',
    expectedGoals,
    expectedGoalsConceded,
  };
  lastUclStatsFetch = now;
  return cachedUclStats;
}

// Fetch UCL 36 teams, Matchdays 1-8, and 144 matches from FotMob overview
async function getUclTeamsAndFixtures(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedUclOverview && now - lastUclOverviewFetch < 5 * 60 * 1000) {
    return cachedUclOverview;
  }

  try {
    const res = await fetchWithTimeout('https://www.fotmob.com/leagues/42/overview/champions-league', 8000);
    if (res.ok) {
      const html = await res.text();
      const nextData = extractNextData(html);
      if (nextData) {
        const tableAll = nextData.props?.pageProps?.table?.[0]?.data?.table?.all || [];
        const allMatches = nextData.props?.pageProps?.fixtures?.allMatches || [];

        if (tableAll.length > 0 && allMatches.length > 0) {
          const teams = tableAll.map((t: any) => {
            const numericId = parseInt(String(t.id), 10);
            return {
              id: numericId,
              name: t.name,
              short_name: getUclShortCode(numericId, t.name, t.shortName),
              code: numericId,
              strength: 3,
              strength_overall_home: 1200,
              strength_overall_away: 1100,
              strength_attack_home: 1200,
              strength_attack_away: 1100,
              strength_defence_home: 1200,
              strength_defence_away: 1100,
            };
          });

          const parseRound = (m: any): number => {
            const raw = m.round ?? m.roundName ?? 1;
            const parsed = parseInt(String(raw), 10);
            if (!isNaN(parsed) && parsed > 0) return parsed;
            const digits = String(m.roundName || '').replace(/\D+/g, '');
            return parseInt(digits, 10) || 1;
          };

          const fixtures = allMatches
            .map((m: any, idx: number) => {
              const round = parseRound(m);
              const scoreParts = typeof m.status?.scoreStr === 'string'
                ? m.status.scoreStr.split('-').map((s: string) => parseInt(s.trim(), 10))
                : null;
              return {
                id: parseInt(String(m.id || idx + 1), 10),
                event: round,
                team_h: parseInt(String(m.home?.id), 10),
                team_a: parseInt(String(m.away?.id), 10),
                team_h_difficulty: 3,
                team_a_difficulty: 3,
                finished: !!m.status?.finished,
                kickoff_time: m.status?.utcTime || new Date().toISOString(),
                team_h_score: scoreParts && !isNaN(scoreParts[0]) ? scoreParts[0] : null,
                team_a_score: scoreParts && !isNaN(scoreParts[1]) ? scoreParts[1] : null,
              };
            })
            .filter((f: any) => f.event >= 1 && f.event <= 8 && f.team_h > 0 && f.team_a > 0);

          // Matchdays 1 to 8
          let currentRound = 8;
          for (const round of [1, 2, 3, 4, 5, 6, 7, 8]) {
            const roundMatches = fixtures.filter((f: any) => f.event === round);
            const finished = roundMatches.length > 0 && roundMatches.every((f: any) => f.finished);
            if (!finished) {
              currentRound = round;
              break;
            }
          }

          const events = [1, 2, 3, 4, 5, 6, 7, 8].map((round) => {
            const roundMatches = fixtures.filter((f: any) => f.event === round);
            const finished = roundMatches.length > 0 && roundMatches.every((f: any) => f.finished);
            return {
              id: round,
              name: `Matchday ${round}`,
              deadline_time: roundMatches[0]?.kickoff_time || new Date().toISOString(),
              is_previous: round === currentRound - 1,
              is_current: round === currentRound,
              is_next: round === currentRound + 1,
              finished,
            };
          });

          cachedUclOverview = { teams, events, fixtures, liveOverview: true };
          lastUclOverviewFetch = now;
          return cachedUclOverview;
        }
      }
    }
  } catch (err) {
    console.warn('Failed to scrape live UCL overview:', err);
  }

  // Fallback teams & valid circle-method round-robin fixtures (1 match per team per MD)
  const teams = FALLBACK_UCL_TEAMS.map((t) => ({
    id: t.id,
    name: t.name,
    short_name: getUclShortCode(t.id, t.name, t.shortName),
    code: t.id,
    strength: 3,
    strength_overall_home: 1200,
    strength_overall_away: 1100,
    strength_attack_home: 1200,
    strength_attack_away: 1100,
    strength_defence_home: 1200,
    strength_defence_away: 1100,
  }));

  const events = [1, 2, 3, 4, 5, 6, 7, 8].map((round) => ({
    id: round,
    name: `Matchday ${round}`,
    deadline_time: new Date().toISOString(),
    is_previous: round === 4,
    is_current: round === 5,
    is_next: round === 6,
    finished: round < 5,
  }));

  const fixtures: any[] = [];
  let fId = 1;
  const n = teams.length;
  const rotating = teams.slice(1);
  for (let md = 1; md <= 8; md++) {
    const roundList = [teams[0], ...rotating];
    for (let i = 0; i < n / 2; i++) {
      const t1 = roundList[i];
      const t2 = roundList[n - 1 - i];
      const swapHome = (i + md) % 2 === 1;
      fixtures.push({
        id: fId++,
        event: md,
        team_h: swapHome ? t2.id : t1.id,
        team_a: swapHome ? t1.id : t2.id,
        team_h_difficulty: 3,
        team_a_difficulty: 3,
        finished: md < 5,
        kickoff_time: new Date().toISOString(),
        team_h_score: null,
        team_a_score: null,
      });
    }
    const last = rotating.pop()!;
    rotating.unshift(last);
  }

  cachedUclOverview = { teams, events, fixtures, liveOverview: false };
  lastUclOverviewFetch = now;
  return cachedUclOverview;
}

// Fetch UCL player stats (xG + xA per 90)
async function getFotmobUclAttackers(forceRefresh = false, seasonId = UCL_SEASON_ID) {
  const now = Date.now();
  if (!forceRefresh && cachedUclAttackers && now - lastUclAttackersFetch < 5 * 60 * 1000) {
    return cachedUclAttackers;
  }

  const result = {
    players: [] as any[],
    source: 'fallback' as 'live' | 'fallback',
    lastUpdated: new Date().toISOString(),
    statName: '_expected_goals_and_expected_assists_per_90',
    url: `https://www.fotmob.com/leagues/42/stats/season/${seasonId}/players/_expected_goals_and_expected_assists_per_90`,
  };

  try {
    const jsonUrl = `https://data.fotmob.com/stats/42/season/${seasonId}/_expected_goals_and_expected_assists_per_90.json`;
    const res = await fetchWithTimeout(jsonUrl, 7000);
    if (res.ok) {
      const json = await res.json();
      const list = json?.TopLists?.[0]?.StatList || [];
      if (Array.isArray(list) && list.length > 0) {
        result.players = list.map((item: any) => {
          const teamId = parseInt(String(item.TeamId || 0), 10);
          const teamName = item.TeamName || '';
          return {
            id: item.ParticiantId || item.id || 0,
            name: item.ParticipantName || item.name || '',
            teamName,
            teamCode: getUclShortCode(teamId, teamName),
            teamId,
            teamColor: item.TeamColor || '#141414',
            xgXaPer90: parseFloat(item.StatValue || 0),
            goalsAssistsPer90: parseFloat(item.SubStatValue || 0),
            minutesPlayed: parseInt(item.MinutesPlayed || 0, 10),
            matchesPlayed: parseInt(item.MatchesPlayed || 1, 10),
            rank: parseInt(item.Rank || 0, 10),
            countryCode: item.ParticipantCountryCode || '',
            positions: item.Positions || [],
          };
        });
        result.source = 'live';
        cachedUclAttackers = result;
        lastUclAttackersFetch = now;
        return result;
      }
    }
  } catch (err) {
    console.warn('Failed to fetch live FotMob UCL player stats JSON, attempting HTML scrape:', err);
  }

  // Fallback to scraping FotMob UCL player stats HTML page
  try {
    const pageUrl = `https://www.fotmob.com/leagues/42/stats/season/${seasonId}/players/_expected_goals_and_expected_assists_per_90`;
    const pageRes = await fetchWithTimeout(pageUrl, 7000);
    if (pageRes.ok) {
      const html = await pageRes.text();
      const nextData = extractNextData(html);
      const statsData = nextData?.props?.pageProps?.data?.statsData || [];
      if (Array.isArray(statsData) && statsData.length > 0) {
        result.players = statsData.map((item: any) => {
          const teamId = parseInt(String(item.teamId || 0), 10);
          const teamName = item.teamName || '';
          return {
            id: item.id || 0,
            name: item.name || '',
            teamName,
            teamCode: getUclShortCode(teamId, teamName),
            teamId,
            teamColor: '#141414',
            xgXaPer90: parseFloat(item.statValue?.value || 0),
            goalsAssistsPer90: parseFloat(item.substatValue?.value || 0),
            minutesPlayed: parseInt(item.minutesPlayed || 0, 10),
            matchesPlayed: parseInt(item.matchesPlayed || 1, 10),
            rank: parseInt(item.rank || 0, 10),
            countryCode: item.countryCode || '',
            positions: item.position ? [item.position] : [],
          };
        });
        result.source = 'live';
        cachedUclAttackers = result;
        lastUclAttackersFetch = now;
        return result;
      }
    }
  } catch (err) {
    console.warn('Scraping FotMob UCL player stats page failed:', err);
  }

  result.players = FALLBACK_UCL_ATTACKERS;
  cachedUclAttackers = result;
  lastUclAttackersFetch = now;
  return result;
}

// UCL API Routes
app.get('/api/ucl', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const fotmob = await getFotmobUclStats(forceRefresh);
    const [uclData, attackers] = await Promise.all([
      getUclTeamsAndFixtures(forceRefresh),
      getFotmobUclAttackers(forceRefresh, fotmob.seasonId || UCL_SEASON_ID),
    ]);

    res.json({
      success: true,
      tournament: 'ucl',
      fotmob,
      attackers,
      fpl: {
        teams: uclData.teams,
        events: uclData.events,
        fixtures: uclData.fixtures,
        liveFpl: uclData.liveOverview !== false,
      },
      lastFetched: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error handling /api/ucl:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch UCL Fantasy data',
    });
  }
});

app.get('/api/ucl/attackers', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const fotmob = await getFotmobUclStats(forceRefresh);
    const attackers = await getFotmobUclAttackers(forceRefresh, fotmob.seasonId || UCL_SEASON_ID);
    res.json({
      success: true,
      tournament: 'ucl',
      attackers,
      lastFetched: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error handling /api/ucl/attackers:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch UCL attackers',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FPL FDR & FotMob xG server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
