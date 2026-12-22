'use client';

import { useEffect, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useParams, useRouter } from 'next/navigation';
import { useCachedFetch } from '@/hooks/useCachedFetch';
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
import { Loading, Notice, PageHead, Segmented } from '@/app/components/ui';
import { outcomeOf } from '@/lib/chess/games';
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

import { FEATURES } from '@/lib/features';

// Analytics libraries
import { computeHeatmapData } from '@/lib/analytics/heatmapAnalyzer';
import { computeConsistency } from '@/lib/analytics/consistencyAnalyzer';
import { detectTilt } from '@/lib/analytics/tiltDetector';
import { computeHourlyWinrate } from '@/lib/analytics/hourlyWinrateAnalyzer';
import { computeDayOfWeek } from '@/lib/analytics/dayOfWeekAnalyzer';
import { groupIntoSessions, computeSessionImpact } from '@/lib/analytics/sessionAnalyzer';

// Set French locale for dayjs
dayjs.locale('fr');

// Embarque le générateur de PDF, très lourd : chargé seulement si l'onglet est ouvert
const ReportsSection = dynamic(() => import('@/app/components/stats/ReportsSection'), { ssr: false });

type StatsTab = 'overview' | 'advanced' | 'reports';

export default function StatsPage() {
  const params = useParams();
  const router = useRouter();
  const username = params?.username as string;

  // Use cached fetch for player stats
  const {
    data: playerStats,
    error: statsError,
  } = useCachedFetch<any>(
    username ? `https://api.chess.com/pub/player/${username}/stats` : null,
    username,
    { platform: 'chesscom', cacheMaxAge: 1000 * 60 * 60 * 24 }
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [ratingHistory, setRatingHistory] = useState<RatingPoint[]>([]);
  const [allGames, setAllGames] = useState<Game[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('3m');
  const [gameModeFilter, setGameModeFilter] = useState<GameMode>('blitz');
  const [showMilestonesModal, setShowMilestonesModal] = useState(false);
  const [activeTab, setActiveTab] = useState<StatsTab>('overview');

  // Heatmap state
  const [heatmapData, setHeatmapData] = useState<HeatmapData | null>(null);
  const [heatmapLoading, setHeatmapLoading] = useState(false);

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
        if (!archivesResponse.ok) throw new Error('Chess.com ne répond pas');
        const archivesData = await archivesResponse.json();

        const allRatingPoints: RatingPoint[] = [];
        const allGamesData: Game[] = [];

        const allArchives = archivesData.archives;

        for (let index = 0; index < allArchives.length; index++) {
          const archiveUrl = allArchives[index];
          setProgress({ done: index + 1, total: allArchives.length });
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
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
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
    const losses = filteredData.filter((p) => outcomeOf(p.result) === 'loss').length;
    const draws = filteredData.filter((p) => outcomeOf(p.result) === 'draw').length;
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
      } else if (outcomeOf(point.result) === 'loss') {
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

  // Rating curve, and its 7-day projection (trend of the last 30 games, from the current rating)
  const ratingCurve = useMemo(
    () => filteredData.map((point) => ({ date: point.date, rating: point.rating })),
    [filteredData]
  );

  const prediction = useMemo(() => {
    if (ratingCurve.length < 30) return [];
    const recent = ratingCurve.slice(-30);
    const n = recent.length;
    const sumX = recent.reduce((sum, _, i) => sum + i, 0);
    const sumY = recent.reduce((sum, d) => sum + d.rating, 0);
    const sumXY = recent.reduce((sum, d, i) => sum + i * d.rating, 0);
    const sumXX = recent.reduce((sum, _, i) => sum + i * i, 0);
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const last = recent[n - 1];

    return Array.from({ length: 7 }, (_, i) => ({
      date: last.date + (i + 1) * 24 * 60 * 60 * 1000,
      prediction: Math.round(last.rating + slope * (i + 1)),
    }));
  }, [ratingCurve]);

  // Performance by week
  const performanceByWeek = useMemo(() => {
    const weeks: { [key: string]: { wins: number; losses: number; draws: number } } = {};

    filteredData.forEach((point) => {
      const week = dayjs(point.date).startOf('week').format('DD/MM/YY');
      if (!weeks[week]) {
        weeks[week] = { wins: 0, losses: 0, draws: 0 };
      }

      if (point.result === 'win') weeks[week].wins++;
      else if (outcomeOf(point.result) === 'loss') weeks[week].losses++;
      else weeks[week].draws++;
    });

    return Object.entries(weeks).map(([week, data]) => ({
      week: week.slice(0, 5),
      ...data,
    }));
  }, [filteredData]);

  // Current rating per game mode
  const ratingsByMode = useMemo(() => {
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

    const order = ['bullet', 'blitz', 'rapid', 'daily'];
    const modes = Object.entries(modeData).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));

    return modes.map(([mode, data]) => ({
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
      } else if (outcomeOf(result) === 'loss') {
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

  if (error || statsError) {
    return (
      <div className="page">
        <Notice
          title="Les statistiques n'ont pas pu être chargées"
          action={
            <button type="button" className="btn" onClick={() => router.push(`/chesscom/user/${username}`)}>
              Retour au profil
            </button>
          }
        >
          {error ?? 'Chess.com ne répond pas'}. Réessaie dans un instant.
        </Notice>
      </div>
    );
  }

  if (loading) {
    return (
      <Loading>
        {progress.total ? `Lecture des parties, mois ${progress.done} sur ${progress.total}` : 'Chargement des statistiques…'}
      </Loading>
    );
  }

  const tabs: { value: StatsTab; label: string }[] = [
    { value: 'overview', label: "Vue d'ensemble" },
    { value: 'advanced', label: 'Analyse avancée' },
    ...(FEATURES.monthlyReports ? [{ value: 'reports' as StatsTab, label: 'Rapports' }] : []),
  ];

  return (
    <div className="page">
      <PageHead
        title="Stats"
        action={<Segmented label="Vue" options={tabs} value={activeTab} onChange={setActiveTab} />}
      >
        Toute la progression de {decodeURIComponent(username)}, cadence par cadence.
      </PageHead>

      {activeTab === 'reports' ? (
        <ReportsSection username={username} />
      ) : (
        <>
          <StatsFilters
            timeFilter={timeFilter}
            setTimeFilter={setTimeFilter}
            gameModeFilter={gameModeFilter}
            setGameModeFilter={setGameModeFilter}
            onExport={handleExport}
          />

          {filteredData.length === 0 ? (
            <Notice title="Aucune partie sur cette période">Élargis la période ou change de cadence.</Notice>
          ) : (
            <>
              <KPICards stats={stats} />

              {activeTab === 'overview' && (
                <>
                  <RatingEvolutionChart
                    history={ratingCurve}
                    prediction={prediction}
                    milestones={milestones}
                    onShowMilestones={() => setShowMilestonesModal(true)}
                  />
                  <div className="grid gap-[18px] md:grid-cols-2">
                    <ResultsDistribution stats={stats} />
                    <ColorPerformance stats={stats} />
                  </div>
                  <WeeklyPerformance performanceByWeek={performanceByWeek} />
                  <GameModeComparison ratings={ratingsByMode} winRateByMode={winRateByMode} />
                  <HourlyStats hourlyStats={hourlyStats} />
                  <OpeningStatsSection openingStats={openingStats} />
                  <AdvancedStats stats={stats} />
                </>
              )}

              {activeTab === 'advanced' && (
                <>
                  <div className="grid gap-[18px] md:grid-cols-2">
                    <ChessboardHeatmap heatmapData={heatmapData} loading={heatmapLoading} />
                    <TiltDetection data={tiltData} />
                  </div>
                  <ConsistencyGraph data={consistencyData} />
                  <div className="grid gap-[18px] md:grid-cols-2">
                    <WinrateByHour data={hourlyWinrateData} />
                    <BestDaysOfWeek data={dayOfWeekData} />
                  </div>
                  <SessionLengthImpact data={sessionImpactData} />
                </>
              )}
            </>
          )}
        </>
      )}

      {showMilestonesModal && (
        <MilestonesModal milestones={milestones} onClose={() => setShowMilestonesModal(false)} />
      )}
    </div>
  );
}
