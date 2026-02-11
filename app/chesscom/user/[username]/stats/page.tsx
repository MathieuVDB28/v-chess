'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCachedFetch } from '@/hooks/useCachedFetch';
import { StatsReport } from 'iconoir-react';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

import type {
  Game,
  RatingPoint,
  Stats,
  OpeningStats as OpeningStatsType,
  Milestone,
  TimeFilter,
  GameMode,
  HeatmapData,
  ConsistencyPoint,
  TiltData,
  HourlyWinrateData,
  DayOfWeekData,
  SessionImpactData,
} from '@/types/stats';

// Extracted overview components
import KPICards from '@/app/components/stats/KPICards';
import StatsFilters from '@/app/components/stats/StatsFilters';
import RatingEvolutionChart from '@/app/components/stats/RatingEvolutionChart';
import ResultsDistribution from '@/app/components/stats/ResultsDistribution';
import WeeklyPerformance from '@/app/components/stats/WeeklyPerformance';
import ColorPerformance from '@/app/components/stats/ColorPerformance';
import GameModeComparison from '@/app/components/stats/GameModeComparison';
import HourlyStats from '@/app/components/stats/HourlyStats';
import OpeningStatsSection from '@/app/components/stats/OpeningStatsSection';
import AdvancedStats from '@/app/components/stats/AdvancedStats';
import MilestonesModal from '@/app/components/stats/MilestonesModal';

// New advanced analytics components
import ChessboardHeatmap from '@/app/components/stats/ChessboardHeatmap';
import ConsistencyGraph from '@/app/components/stats/ConsistencyGraph';
import TiltDetection from '@/app/components/stats/TiltDetection';
import WinrateByHour from '@/app/components/stats/WinrateByHour';
import BestDaysOfWeek from '@/app/components/stats/BestDaysOfWeek';
import SessionLengthImpact from '@/app/components/stats/SessionLengthImpact';

// Reports
import ReportsSection from '@/app/components/stats/ReportsSection';

// Analytics libraries
import { computeHeatmapData } from '@/lib/analytics/heatmapAnalyzer';
import { computeConsistency } from '@/lib/analytics/consistencyAnalyzer';
import { detectTilt } from '@/lib/analytics/tiltDetector';
import { computeHourlyWinrate } from '@/lib/analytics/hourlyWinrateAnalyzer';
import { computeDayOfWeek } from '@/lib/analytics/dayOfWeekAnalyzer';
import { groupIntoSessions, computeSessionImpact } from '@/lib/analytics/sessionAnalyzer';

// Set French locale for dayjs
dayjs.locale('fr');

const CHART_COLORS = {
  win: '#47C47E',
  loss: '#ef4444',
  draw: '#f59e0b',
};

type StatsTab = 'overview' | 'advanced' | 'reports';

export default function StatsPage() {
  const params = useParams();
  const router = useRouter();
  const username = params?.username as string;
  const { data: session } = useSession();

  // Use cached fetch for player stats
  const {
    data: playerStats,
    loading: statsLoading,
    error: statsError,
    fromCache,
  } = useCachedFetch<any>(
    username ? `https://api.chess.com/pub/player/${username}/stats` : null,
    username,
    { platform: 'chesscom', cacheMaxAge: 1000 * 60 * 60 * 24 }
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ratingHistory, setRatingHistory] = useState<RatingPoint[]>([]);
  const [allGames, setAllGames] = useState<Game[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('3m');
  const [gameModeFilter, setGameModeFilter] = useState<GameMode>('blitz');
  const [showMilestonesModal, setShowMilestonesModal] = useState(false);
  const [activeTab, setActiveTab] = useState<StatsTab>('overview');

  // Heatmap state
  const [heatmapData, setHeatmapData] = useState<HeatmapData | null>(null);
  const [heatmapLoading, setHeatmapLoading] = useState(false);

  // Check if viewing own stats
  const isOwnStats =
    session?.user?.chesscom_username?.toLowerCase() === username?.toLowerCase();
  const progressionMessage = isOwnStats
    ? 'Analyse complete de ta progression'
    : `Analyse complete de la progression de ${username}`;

  // Set default game mode when stats load
  useEffect(() => {
    if (playerStats) {
      const modes = [
        { mode: 'bullet' as GameMode, rating: playerStats.chess_bullet?.last?.rating || 0 },
        { mode: 'blitz' as GameMode, rating: playerStats.chess_blitz?.last?.rating || 0 },
        { mode: 'rapid' as GameMode, rating: playerStats.chess_rapid?.last?.rating || 0 },
        { mode: 'daily' as GameMode, rating: playerStats.chess_daily?.last?.rating || 0 },
      ];
      const bestMode = modes.reduce((best, current) =>
        current.rating > best.rating ? current : best
      );
      setGameModeFilter(bestMode.mode);
    }
  }, [playerStats]);

  // Fetch rating history from game archives
  useEffect(() => {
    const fetchRatingHistory = async () => {
      if (!username || !playerStats) return;

      try {
        setLoading(true);
        setError(null);

        const archivesResponse = await fetch(
          `https://api.chess.com/pub/player/${username}/games/archives`
        );
        if (!archivesResponse.ok) throw new Error('Failed to fetch archives');
        const archivesData = await archivesResponse.json();

        const allRatingPoints: RatingPoint[] = [];
        const allGamesData: Game[] = [];

        const allArchives = archivesData.archives;

        for (const archiveUrl of allArchives) {
          const gamesResponse = await fetch(archiveUrl);
          if (!gamesResponse.ok) continue;
          const gamesData = await gamesResponse.json();

          gamesData.games.forEach((game: Game) => {
            const isWhite = game.white.username.toLowerCase() === username.toLowerCase();
            const player = isWhite ? game.white : game.black;
            const result = player.result;

            allRatingPoints.push({
              date: game.end_time * 1000,
              rating: player.rating,
              timeClass: game.time_class,
              result,
              isWhite,
            });

            allGamesData.push(game);
          });
        }

        allRatingPoints.sort((a, b) => a.date - b.date);
        setRatingHistory(allRatingPoints);
        setAllGames(allGamesData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchRatingHistory();
  }, [username, playerStats]);

  // Compute heatmap when advanced tab is active and games change
  useEffect(() => {
    if (activeTab !== 'advanced' || allGames.length === 0 || !username) return;

    const filteredGames = allGames.filter((g) => g.time_class === gameModeFilter && g.pgn);
    if (filteredGames.length === 0) {
      setHeatmapData(null);
      return;
    }

    setHeatmapLoading(true);
    // Use setTimeout to avoid blocking UI
    const timer = setTimeout(() => {
      const data = computeHeatmapData(filteredGames, username, 100);
      setHeatmapData(data);
      setHeatmapLoading(false);
    }, 0);

    return () => clearTimeout(timer);
  }, [activeTab, allGames, gameModeFilter, username]);

  // Filter data based on time and game mode
  const filteredData = useMemo(() => {
    let filtered = ratingHistory.filter((point) => point.timeClass === gameModeFilter);

    if (timeFilter !== 'all') {
      const now = Date.now();
      const filterMap: Record<TimeFilter, number> = {
        '7d': 7 * 24 * 60 * 60 * 1000,
        '1m': 30 * 24 * 60 * 60 * 1000,
        '3m': 90 * 24 * 60 * 60 * 1000,
        '6m': 180 * 24 * 60 * 60 * 1000,
        '1y': 365 * 24 * 60 * 60 * 1000,
        'all': Infinity,
      };
      const cutoff = now - filterMap[timeFilter];
      filtered = filtered.filter((point) => point.date >= cutoff);
    }

    return filtered;
  }, [ratingHistory, timeFilter, gameModeFilter]);

  // Calculate statistics
  const stats: Stats = useMemo(() => {
    if (filteredData.length === 0) {
      return {
        currentRating: 0,
        bestRating: 0,
        progression: 0,
        totalGames: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        winRate: 0,
        longestWinStreak: 0,
        longestLossStreak: 0,
        bestDay: { date: '', change: 0 },
        worstDay: { date: '', change: 0 },
        whiteWinRate: 0,
        blackWinRate: 0,
        whiteGames: 0,
        blackGames: 0,
      };
    }

    const currentRating = filteredData[filteredData.length - 1].rating;
    const bestRating = Math.max(...filteredData.map((p) => p.rating));
    const startRating = filteredData[0].rating;
    const progression = currentRating - startRating;

    const wins = filteredData.filter((p) => p.result === 'win').length;
    const losses = filteredData.filter(
      (p) => p.result === 'checkmated' || p.result === 'timeout' || p.result === 'resigned'
    ).length;
    const draws = filteredData.filter(
      (p) =>
        p.result === 'agreed' ||
        p.result === 'stalemate' ||
        p.result === 'repetition' ||
        p.result === 'insufficient'
    ).length;
    const totalGames = filteredData.length;
    const winRate = totalGames > 0 ? (wins / totalGames) * 100 : 0;

    const whiteGames = filteredData.filter((p) => p.isWhite);
    const blackGames = filteredData.filter((p) => !p.isWhite);
    const whiteWins = whiteGames.filter((p) => p.result === 'win').length;
    const blackWins = blackGames.filter((p) => p.result === 'win').length;
    const whiteWinRate = whiteGames.length > 0 ? (whiteWins / whiteGames.length) * 100 : 0;
    const blackWinRate = blackGames.length > 0 ? (blackWins / blackGames.length) * 100 : 0;

    let currentWinStreak = 0;
    let longestWinStreak = 0;
    let currentLossStreak = 0;
    let longestLossStreak = 0;

    filteredData.forEach((point) => {
      if (point.result === 'win') {
        currentWinStreak++;
        currentLossStreak = 0;
        longestWinStreak = Math.max(longestWinStreak, currentWinStreak);
      } else if (
        point.result === 'checkmated' ||
        point.result === 'timeout' ||
        point.result === 'resigned'
      ) {
        currentLossStreak++;
        currentWinStreak = 0;
        longestLossStreak = Math.max(longestLossStreak, currentLossStreak);
      } else {
        currentWinStreak = 0;
        currentLossStreak = 0;
      }
    });

    const dailyChanges: { [key: string]: number } = {};
    filteredData.forEach((point, index) => {
      if (index === 0) return;
      const date = dayjs(point.date).format('YYYY-MM-DD');
      const change = point.rating - filteredData[index - 1].rating;
      dailyChanges[date] = (dailyChanges[date] || 0) + change;
    });

    const days = Object.entries(dailyChanges);
    const bestDay = days.reduce(
      (best, [date, change]) => (change > best.change ? { date, change } : best),
      { date: '', change: -Infinity }
    );
    const worstDay = days.reduce(
      (worst, [date, change]) => (change < worst.change ? { date, change } : worst),
      { date: '', change: Infinity }
    );

    return {
      currentRating,
      bestRating,
      progression,
      totalGames,
      wins,
      losses,
      draws,
      winRate,
      longestWinStreak,
      longestLossStreak,
      bestDay: bestDay.change === -Infinity ? { date: '', change: 0 } : bestDay,
      worstDay: worstDay.change === Infinity ? { date: '', change: 0 } : worstDay,
      whiteWinRate,
      blackWinRate,
      whiteGames: whiteGames.length,
      blackGames: blackGames.length,
    };
  }, [filteredData]);

  // Calculate milestones
  const milestones: Milestone[] = useMemo(() => {
    const milestoneRatings = [500, 800, 1000, 1200, 1400, 1500, 1600, 1800, 2000, 2200, 2400, 2600, 2800, 3000];
    const found: Milestone[] = [];
    const seenRatings = new Set<number>();

    const gameModeData = ratingHistory.filter((point) => point.timeClass === gameModeFilter);

    gameModeData.forEach((point) => {
      milestoneRatings.forEach((milestone) => {
        if (point.rating >= milestone && !seenRatings.has(milestone)) {
          seenRatings.add(milestone);
          found.push({
            rating: milestone,
            date: point.date,
            label: `${milestone}`,
          });
        }
      });
    });

    return found;
  }, [ratingHistory, gameModeFilter]);

  // Prepare chart data with prediction
  const lineChartData = useMemo(() => {
    const data = filteredData.map((point) => ({
      date: dayjs(point.date).format('DD/MM/YY'),
      timestamp: point.date,
      rating: point.rating,
      fullDate: dayjs(point.date).format('DD MMM YYYY HH:mm'),
    }));

    if (data.length >= 30) {
      const last30Days = data.slice(-30);
      const n = last30Days.length;
      const sumX = last30Days.reduce((sum, _, i) => sum + i, 0);
      const sumY = last30Days.reduce((sum, d) => sum + d.rating, 0);
      const sumXY = last30Days.reduce((sum, d, i) => sum + i * d.rating, 0);
      const sumXX = last30Days.reduce((sum, _, i) => sum + i * i, 0);

      const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;

      const lastTimestamp = data[data.length - 1].timestamp;
      const dayMs = 24 * 60 * 60 * 1000;

      for (let i = 1; i <= 7; i++) {
        const futureTimestamp = lastTimestamp + i * dayMs;
        const predictedRating = Math.round(intercept + slope * (n + i - 1));
        data.push({
          date: dayjs(futureTimestamp).format('DD/MM/YY'),
          timestamp: futureTimestamp,
          rating: NaN,
          prediction: predictedRating,
          fullDate: dayjs(futureTimestamp).format('DD MMM YYYY'),
        } as any);
      }
    }

    return data;
  }, [filteredData]);

  const pieChartData = [
    { name: 'Victoires', value: stats.wins, color: CHART_COLORS.win },
    { name: 'Defaites', value: stats.losses, color: CHART_COLORS.loss },
    { name: 'Nulles', value: stats.draws, color: CHART_COLORS.draw },
  ];

  // Performance by week
  const performanceByWeek = useMemo(() => {
    const weeks: { [key: string]: { wins: number; losses: number; draws: number } } = {};

    filteredData.forEach((point) => {
      const week = dayjs(point.date).startOf('week').format('DD/MM');
      if (!weeks[week]) {
        weeks[week] = { wins: 0, losses: 0, draws: 0 };
      }

      if (point.result === 'win') weeks[week].wins++;
      else if (
        point.result === 'checkmated' ||
        point.result === 'timeout' ||
        point.result === 'resigned'
      )
        weeks[week].losses++;
      else weeks[week].draws++;
    });

    return Object.entries(weeks).map(([week, data]) => ({
      week,
      ...data,
      winRate: ((data.wins / (data.wins + data.losses + data.draws)) * 100).toFixed(1),
    }));
  }, [filteredData]);

  // Radar chart for game modes
  const radarData = useMemo(() => {
    if (!playerStats) return [];

    const modes = [
      { name: 'Bullet', rating: playerStats.chess_bullet?.last?.rating || 0 },
      { name: 'Blitz', rating: playerStats.chess_blitz?.last?.rating || 0 },
      { name: 'Rapid', rating: playerStats.chess_rapid?.last?.rating || 0 },
      { name: 'Daily', rating: playerStats.chess_daily?.last?.rating || 0 },
    ];

    return modes.filter((mode) => mode.rating > 0);
  }, [playerStats]);

  // Win rate by game mode
  const winRateByMode = useMemo(() => {
    const modeData: { [key: string]: { wins: number; total: number } } = {};

    ratingHistory.forEach((point) => {
      if (!modeData[point.timeClass]) {
        modeData[point.timeClass] = { wins: 0, total: 0 };
      }
      modeData[point.timeClass].total++;
      if (point.result === 'win') {
        modeData[point.timeClass].wins++;
      }
    });

    return Object.entries(modeData).map(([mode, data]) => ({
      mode: mode.charAt(0).toUpperCase() + mode.slice(1),
      winRate: ((data.wins / data.total) * 100).toFixed(1),
      total: data.total,
    }));
  }, [ratingHistory]);

  // Preferred playing hours
  const hourlyStats = useMemo(() => {
    const hours: { [key: number]: number } = {};

    filteredData.forEach((point) => {
      const hour = dayjs(point.date).hour();
      hours[hour] = (hours[hour] || 0) + 1;
    });

    return Array.from({ length: 24 }, (_, i) => ({
      hour: `${i}h`,
      games: hours[i] || 0,
    }));
  }, [filteredData]);

  // Extract opening name from PGN
  const extractOpeningFromPGN = (pgn: string): string => {
    if (!pgn) return 'Inconnu';

    const ecoUrlMatch = pgn.match(/\[ECOUrl\s+"https:\/\/www\.chess\.com\/openings\/([^"]+)"\]/);
    if (ecoUrlMatch && ecoUrlMatch[1]) {
      return ecoUrlMatch[1]
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
        .replace(/\s+/g, ' ')
        .replace(/(\w+\s\w+)\s(\w+.*)/g, '$1: $2')
        .slice(0, 50);
    }

    const ecoMatch = pgn.match(/\[ECO\s+"([^"]+)"\]/);
    if (ecoMatch && ecoMatch[1]) {
      return ecoMatch[1];
    }

    return 'Autre';
  };

  // Calculate opening statistics
  const openingStats: OpeningStatsType[] = useMemo(() => {
    const openingsMap: { [key: string]: OpeningStatsType } = {};

    const relevantGames = allGames.filter((game) => {
      const gameDate = game.end_time * 1000;
      const isRightMode = game.time_class === gameModeFilter;

      if (!isRightMode) return false;

      if (timeFilter !== 'all') {
        const now = Date.now();
        const filterMap: Record<TimeFilter, number> = {
          '7d': 7 * 24 * 60 * 60 * 1000,
          '1m': 30 * 24 * 60 * 60 * 1000,
          '3m': 90 * 24 * 60 * 60 * 1000,
          '6m': 180 * 24 * 60 * 60 * 1000,
          '1y': 365 * 24 * 60 * 60 * 1000,
          'all': Infinity,
        };
        const cutoff = now - filterMap[timeFilter];
        if (gameDate < cutoff) return false;
      }

      return true;
    });

    relevantGames.forEach((game) => {
      const openingName = extractOpeningFromPGN(game.pgn || '');
      const isWhite = game.white.username.toLowerCase() === username.toLowerCase();
      const player = isWhite ? game.white : game.black;
      const result = player.result;

      if (!openingsMap[openingName]) {
        openingsMap[openingName] = {
          name: openingName,
          count: 0,
          wins: 0,
          losses: 0,
          draws: 0,
          winRate: 0,
        };
      }

      openingsMap[openingName].count++;

      if (result === 'win') {
        openingsMap[openingName].wins++;
      } else if (
        result === 'checkmated' ||
        result === 'timeout' ||
        result === 'resigned'
      ) {
        openingsMap[openingName].losses++;
      } else {
        openingsMap[openingName].draws++;
      }
    });

    const openingsArray = Object.values(openingsMap).map((opening) => ({
      ...opening,
      winRate: opening.count > 0 ? (opening.wins / opening.count) * 100 : 0,
    }));

    return openingsArray.sort((a, b) => b.count - a.count).slice(0, 10);
  }, [allGames, gameModeFilter, timeFilter, username]);

  // ============ Advanced analytics useMemos ============

  const consistencyData: ConsistencyPoint[] = useMemo(() => {
    if (activeTab !== 'advanced') return [];
    return computeConsistency(filteredData);
  }, [filteredData, activeTab]);

  const tiltData: TiltData = useMemo(() => {
    if (activeTab !== 'advanced') return { episodes: [], tiltScore: 0, avgLossesPerTilt: 0 };
    return detectTilt(filteredData);
  }, [filteredData, activeTab]);

  const hourlyWinrateData: HourlyWinrateData[] = useMemo(() => {
    if (activeTab !== 'advanced') return [];
    return computeHourlyWinrate(filteredData);
  }, [filteredData, activeTab]);

  const dayOfWeekData: DayOfWeekData[] = useMemo(() => {
    if (activeTab !== 'advanced') return [];
    return computeDayOfWeek(filteredData);
  }, [filteredData, activeTab]);

  const sessionImpactData: SessionImpactData[] = useMemo(() => {
    if (activeTab !== 'advanced') return [];
    const sessions = groupIntoSessions(filteredData);
    return computeSessionImpact(sessions);
  }, [filteredData, activeTab]);

  // Export data function
  const handleExport = () => {
    const csvContent = [
      ['Date', 'Rating', 'Mode', 'Result', 'Couleur'],
      ...filteredData.map((point) => [
        dayjs(point.date).format('YYYY-MM-DD HH:mm:ss'),
        point.rating,
        point.timeClass,
        point.result,
        point.isWhite ? 'Blanc' : 'Noir',
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${username}_stats_${dayjs().format('YYYY-MM-DD')}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-foreground/60">Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">Erreur: {error}</p>
          <button
            onClick={() => router.push(`/chesscom/user/${username}`)}
            className="bg-primary text-background px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
          >
            Retour au profil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-background border-b border-primary/10">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-2">
            <StatsReport className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold text-foreground">Statistiques detaillees</h1>
          </div>
          <p className="text-foreground/60">{progressionMessage}</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-primary/10 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="flex gap-1">
            {[
              { value: 'overview' as StatsTab, label: "Vue d'ensemble" },
              { value: 'advanced' as StatsTab, label: 'Analyse avancee' },
              { value: 'reports' as StatsTab, label: 'Rapports' },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-6 py-4 text-sm font-medium transition-all border-b-2 ${
                  activeTab === tab.value
                    ? 'border-primary text-primary'
                    : 'border-transparent text-foreground/60 hover:text-foreground hover:border-foreground/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filters - shown on overview and advanced tabs */}
        {(activeTab === 'overview' || activeTab === 'advanced') && (
          <>
            <KPICards stats={stats} />
            <StatsFilters
              timeFilter={timeFilter}
              setTimeFilter={setTimeFilter}
              gameModeFilter={gameModeFilter}
              setGameModeFilter={setGameModeFilter}
              onExport={handleExport}
            />
          </>
        )}

        {/* ============ Vue d'ensemble Tab ============ */}
        {activeTab === 'overview' && (
          <>
            <RatingEvolutionChart
              lineChartData={lineChartData}
              milestones={milestones}
              onShowMilestones={() => setShowMilestonesModal(true)}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <ResultsDistribution pieChartData={pieChartData} />
              <WeeklyPerformance performanceByWeek={performanceByWeek} />
            </div>

            <ColorPerformance stats={stats} />
            <GameModeComparison radarData={radarData} winRateByMode={winRateByMode} />
            <HourlyStats hourlyStats={hourlyStats} />
            <OpeningStatsSection openingStats={openingStats} />
            <AdvancedStats stats={stats} />
          </>
        )}

        {/* ============ Analyse avancee Tab ============ */}
        {activeTab === 'advanced' && (
          <div className="space-y-8">
            {/* Row 1: Heatmap + Consistency */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <ChessboardHeatmap heatmapData={heatmapData} loading={heatmapLoading} />
              <ConsistencyGraph data={consistencyData} />
            </div>

            {/* Row 2: Tilt + Winrate by Hour */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <TiltDetection data={tiltData} />
              <WinrateByHour data={hourlyWinrateData} />
            </div>

            {/* Row 3: Day of Week + Session Impact */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <BestDaysOfWeek data={dayOfWeekData} />
              <SessionLengthImpact data={sessionImpactData} />
            </div>
          </div>
        )}

        {/* ============ Rapports Tab ============ */}
        {activeTab === 'reports' && (
          <ReportsSection username={username} />
        )}
      </div>

      {/* Milestones Modal */}
      {showMilestonesModal && (
        <MilestonesModal
          milestones={milestones}
          onClose={() => setShowMilestonesModal(false)}
        />
      )}
    </div>
  );
}
