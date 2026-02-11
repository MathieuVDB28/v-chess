'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  Book,
  Refresh,
  Lock,
  WarningTriangle,
  Sparks,
} from 'iconoir-react';
import AnalysisQuotaBadge from '@/app/components/ai/AnalysisQuotaBadge';
import OpeningTree from '@/app/components/openings/OpeningTree';
import OpeningLineCard from '@/app/components/openings/OpeningLineCard';
import FlashcardQuiz from '@/app/components/openings/FlashcardQuiz';
import FlashcardStatsCard from '@/app/components/openings/FlashcardStatsCard';
import RepertoireSuggestionsView from '@/app/components/openings/RepertoireSuggestionsView';
import OpponentPrepView from '@/app/components/openings/OpponentPrepView';
import {
  OpeningRepertoireData,
  FlashcardData,
  FlashcardStats,
  FlashcardGrade,
  OpeningLineData,
  RepertoireSuggestionsAnalysis,
  OpponentPrepAnalysis,
} from '@/types/openings';
import { AIQuotaStatus } from '@/types/ai';

type TabId = 'repertoire' | 'suggestions' | 'flashcards' | 'preparation';

export default function OpeningsPage() {
  const params = useParams();
  const username = params?.username as string;
  const { data: session, status } = useSession();

  const [activeTab, setActiveTab] = useState<TabId>('repertoire');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quota, setQuota] = useState<AIQuotaStatus | null>(null);

  // Repertoire state
  const [repertoires, setRepertoires] = useState<OpeningRepertoireData[]>([]);
  const [buildingRepertoire, setBuildingRepertoire] = useState(false);
  const [selectedColor, setSelectedColor] = useState<'white' | 'black'>('white');

  // Suggestions state
  const [suggestions, setSuggestions] = useState<RepertoireSuggestionsAnalysis | null>(null);
  const [generatingSuggestions, setGeneratingSuggestions] = useState(false);

  // Flashcard state
  const [flashcards, setFlashcards] = useState<(FlashcardData & { line: OpeningLineData })[]>([]);
  const [flashcardStats, setFlashcardStats] = useState<FlashcardStats | null>(null);
  const [quizMode, setQuizMode] = useState(false);

  // Opponent prep state
  const [opponentPrep, setOpponentPrep] = useState<OpponentPrepAnalysis | null>(null);
  const [generatingPrep, setGeneratingPrep] = useState(false);
  const [prepError, setPrepError] = useState<string | null>(null);
  const [isPro, setIsPro] = useState(false);

  const isOwnProfile = session?.user?.chesscom_username?.toLowerCase() === username?.toLowerCase();

  const fetchQuota = useCallback(async () => {
    try {
      const res = await fetch('/api/subscription/limits', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setQuota({
          used: data.usage?.aiAnalysesUsed || 0,
          limit: data.limits?.aiAnalysesPerMonth,
          remaining: data.limits?.aiAnalysesPerMonth !== null
            ? data.limits.aiAnalysesPerMonth - (data.usage?.aiAnalysesUsed || 0)
            : null,
          resetsAt: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toISOString(),
          isUnlimited: data.limits?.aiAnalysesPerMonth === null,
        });
        setIsPro(data.limits?.opponentPrepAccess === true);
      }
    } catch (err) {
      console.error('Error fetching quota:', err);
    }
  }, []);

  const fetchRepertoire = useCallback(async () => {
    try {
      const res = await fetch('/api/openings/repertoire', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.repertoires) setRepertoires(data.repertoires);
      }
    } catch (err) {
      console.error('Error fetching repertoire:', err);
    }
  }, []);

  const fetchSuggestions = useCallback(async () => {
    try {
      const res = await fetch('/api/openings/suggestions', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.analysis) setSuggestions(data.analysis);
      }
    } catch (err) {
      console.error('Error fetching suggestions:', err);
    }
  }, []);

  const fetchFlashcards = useCallback(async (dueOnly: boolean = false) => {
    try {
      const url = dueOnly ? '/api/openings/flashcards?due=true' : '/api/openings/flashcards';
      const res = await fetch(url, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.cards) setFlashcards(data.cards);
        if (data.stats) setFlashcardStats(data.stats);
      }
    } catch (err) {
      console.error('Error fetching flashcards:', err);
    }
  }, []);

  useEffect(() => {
    if (status === 'authenticated' && isOwnProfile) {
      Promise.all([fetchRepertoire(), fetchSuggestions(), fetchFlashcards(), fetchQuota()])
        .finally(() => setLoading(false));
    } else if (status !== 'loading') {
      setLoading(false);
    }
  }, [status, isOwnProfile, fetchRepertoire, fetchSuggestions, fetchFlashcards, fetchQuota]);

  // Build repertoire
  const handleBuildRepertoire = async () => {
    setBuildingRepertoire(true);
    setError(null);
    try {
      const res = await fetch('/api/openings/repertoire', { method: 'POST', credentials: 'include' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Erreur lors de la construction du répertoire');
        return;
      }
      if (data.repertoires) setRepertoires(data.repertoires);
      fetchQuota();
    } catch {
      setError('Erreur de connexion');
    } finally {
      setBuildingRepertoire(false);
    }
  };

  // Generate suggestions
  const handleGenerateSuggestions = async () => {
    setGeneratingSuggestions(true);
    setError(null);
    try {
      const res = await fetch('/api/openings/suggestions', { method: 'POST', credentials: 'include' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Erreur lors de la génération des suggestions');
        return;
      }
      if (data.analysis) setSuggestions(data.analysis);
      fetchQuota();
    } catch {
      setError('Erreur de connexion');
    } finally {
      setGeneratingSuggestions(false);
    }
  };

  // Toggle main line
  const handleToggleMainLine = async (lineId: string, isMainLine: boolean) => {
    try {
      await fetch('/api/openings/lines', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lineId, isMainLine }),
      });
      fetchRepertoire();
    } catch (err) {
      console.error('Error toggling main line:', err);
    }
  };

  // Create flashcard
  const handleCreateFlashcard = async (lineId: string) => {
    try {
      const res = await fetch('/api/openings/flashcards', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lineIds: [lineId] }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erreur lors de la création de la flashcard');
        return;
      }
      fetchRepertoire();
      fetchFlashcards();
    } catch {
      setError('Erreur de connexion');
    }
  };

  // Grade flashcard
  const handleGradeFlashcard = async (flashcardId: string, grade: FlashcardGrade) => {
    await fetch('/api/openings/flashcards', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ flashcardId, grade }),
    });
  };

  // Generate opponent prep
  const handleGeneratePrep = async (opponentUsername: string) => {
    setGeneratingPrep(true);
    setPrepError(null);
    try {
      const res = await fetch('/api/openings/opponent-prep', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opponentUsername }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setPrepError(data.error || 'Erreur lors de la génération');
        return;
      }
      if (data.prep) setOpponentPrep(data.prep);
      fetchQuota();
    } catch {
      setPrepError('Erreur de connexion');
    } finally {
      setGeneratingPrep(false);
    }
  };

  // Lock screen
  if (status !== 'loading' && (!session || !isOwnProfile)) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-gradient-to-br from-emerald-500/10 via-background to-background border-b border-emerald-500/10">
          <div className="container mx-auto px-4 py-8">
            <div className="flex items-center gap-3">
              <Book className="w-8 h-8 text-emerald-400" />
              <h1 className="text-4xl font-bold text-foreground">Ouvertures</h1>
            </div>
            <p className="text-foreground/60 mt-2">Répertoire d&apos;ouvertures intelligent</p>
          </div>
        </div>
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <Lock className="w-16 h-16 text-foreground/30 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Accès réservé</h2>
            <p className="text-foreground/60">
              {!session
                ? 'Connectez-vous pour accéder au répertoire d\'ouvertures.'
                : 'Le répertoire est uniquement disponible sur votre propre profil.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-emerald-400 mx-auto mb-4" />
          <p className="text-foreground/60">Chargement du répertoire...</p>
        </div>
      </div>
    );
  }

  const whiteRepertoire = repertoires.find(r => r.color === 'white');
  const blackRepertoire = repertoires.find(r => r.color === 'black');
  const selectedRepertoire = selectedColor === 'white' ? whiteRepertoire : blackRepertoire;

  const tabs: { id: TabId; label: string; badge?: number }[] = [
    { id: 'repertoire', label: 'Répertoire' },
    { id: 'suggestions', label: 'Suggestions' },
    {
      id: 'flashcards',
      label: 'Flashcards',
      badge: flashcardStats?.dueToday,
    },
    { id: 'preparation', label: 'Préparation' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-500/10 via-background to-background border-b border-emerald-500/10">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <Book className="w-8 h-8 text-emerald-400" />
                <h1 className="text-4xl font-bold text-foreground">Ouvertures</h1>
              </div>
              <p className="text-foreground/60 mt-2">
                Répertoire d&apos;ouvertures intelligent avec entraînement
              </p>
            </div>
            <AnalysisQuotaBadge quota={quota} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-foreground/10">
        <div className="container mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-emerald-400 text-emerald-400'
                    : 'border-transparent text-foreground/50 hover:text-foreground/70'
                }`}
              >
                {tab.label}
                {tab.badge && tab.badge > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 bg-orange-500/20 text-orange-400 text-xs rounded-full">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Global error */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3">
            <WarningTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span className="text-red-400 text-sm">{error}</span>
          </div>
        )}

        {/* === REPERTOIRE TAB === */}
        {activeTab === 'repertoire' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold">Mon Répertoire</h2>
                {/* Color toggle */}
                <div className="flex items-center gap-1 bg-foreground/5 rounded-lg p-1">
                  <button
                    onClick={() => setSelectedColor('white')}
                    className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                      selectedColor === 'white'
                        ? 'bg-white text-black'
                        : 'text-foreground/50 hover:text-foreground'
                    }`}
                  >
                    Blancs
                  </button>
                  <button
                    onClick={() => setSelectedColor('black')}
                    className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                      selectedColor === 'black'
                        ? 'bg-gray-700 text-white'
                        : 'text-foreground/50 hover:text-foreground'
                    }`}
                  >
                    Noirs
                  </button>
                </div>
              </div>
              <button
                onClick={handleBuildRepertoire}
                disabled={buildingRepertoire || !!(quota && !quota.isUnlimited && (quota.remaining ?? 0) <= 0)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg
                           bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400
                           border border-emerald-500/30 transition-all
                           disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Refresh className={`w-4 h-4 ${buildingRepertoire ? 'animate-spin' : ''}`} />
                {buildingRepertoire ? 'Construction...' : repertoires.length > 0 ? 'Actualiser' : 'Construire'}
              </button>
            </div>

            {selectedRepertoire ? (
              <div className="space-y-6">
                {/* Tree */}
                <OpeningTree tree={selectedRepertoire.tree} color={selectedColor} />

                {/* Lines */}
                {selectedRepertoire.lines.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">
                      Lignes ({selectedRepertoire.lines.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedRepertoire.lines.map(line => (
                        <OpeningLineCard
                          key={line.id}
                          line={line}
                          onToggleMainLine={handleToggleMainLine}
                          onCreateFlashcard={handleCreateFlashcard}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-card/50 backdrop-blur-sm border border-emerald-500/10 rounded-xl p-12 text-center">
                <Book className="w-16 h-16 text-emerald-400/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucun répertoire</h3>
                <p className="text-foreground/60 mb-4">
                  Cliquez sur &quot;Construire&quot; pour analyser vos parties et générer votre répertoire d&apos;ouvertures.
                </p>
              </div>
            )}
          </div>
        )}

        {/* === SUGGESTIONS TAB === */}
        {activeTab === 'suggestions' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Sparks className="w-6 h-6 text-emerald-400" />
                Suggestions IA
              </h2>
              <button
                onClick={handleGenerateSuggestions}
                disabled={
                  generatingSuggestions ||
                  repertoires.length === 0 ||
                  !!(quota && !quota.isUnlimited && (quota.remaining ?? 0) <= 0)
                }
                className="flex items-center gap-2 px-4 py-2 rounded-lg
                           bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400
                           border border-emerald-500/30 transition-all
                           disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Refresh className={`w-4 h-4 ${generatingSuggestions ? 'animate-spin' : ''}`} />
                {generatingSuggestions ? 'Génération...' : suggestions ? 'Actualiser' : 'Générer'}
              </button>
            </div>

            {repertoires.length === 0 && (
              <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-sm text-yellow-400">
                Construisez d&apos;abord votre répertoire (onglet Répertoire) avant de demander des suggestions.
              </div>
            )}

            {suggestions ? (
              <RepertoireSuggestionsView analysis={suggestions} />
            ) : (
              <div className="bg-card/50 backdrop-blur-sm border border-emerald-500/10 rounded-xl p-12 text-center">
                <Sparks className="w-16 h-16 text-emerald-400/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucune suggestion</h3>
                <p className="text-foreground/60">
                  Cliquez sur &quot;Générer&quot; pour obtenir des suggestions personnalisées.
                </p>
              </div>
            )}
          </div>
        )}

        {/* === FLASHCARDS TAB === */}
        {activeTab === 'flashcards' && (
          <div>
            {!quizMode ? (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Entraînement Flashcards</h2>
                  {flashcardStats && flashcardStats.dueToday > 0 && (
                    <button
                      onClick={() => {
                        fetchFlashcards(true);
                        setQuizMode(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg
                                 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400
                                 border border-emerald-500/30 transition-all"
                    >
                      Commencer la révision ({flashcardStats.dueToday})
                    </button>
                  )}
                </div>

                {flashcardStats && (
                  <div className="mb-6">
                    <FlashcardStatsCard stats={flashcardStats} />
                  </div>
                )}

                {flashcardStats && flashcardStats.totalCards === 0 && (
                  <div className="bg-card/50 backdrop-blur-sm border border-emerald-500/10 rounded-xl p-12 text-center">
                    <Book className="w-16 h-16 text-emerald-400/30 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Aucune flashcard</h3>
                    <p className="text-foreground/60">
                      Créez des flashcards depuis l&apos;onglet Répertoire en cliquant sur le &quot;+&quot; sur une ligne.
                    </p>
                  </div>
                )}

                {flashcardStats && flashcardStats.totalCards > 0 && flashcardStats.dueToday === 0 && (
                  <div className="bg-card/50 backdrop-blur-sm border border-green-500/10 rounded-xl p-12 text-center">
                    <Book className="w-16 h-16 text-green-400/30 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2 text-green-400">Tout est à jour !</h3>
                    <p className="text-foreground/60">
                      Aucune carte à réviser pour le moment. Revenez plus tard.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div>
                <button
                  onClick={() => {
                    setQuizMode(false);
                    fetchFlashcards();
                  }}
                  className="mb-6 text-sm text-foreground/50 hover:text-foreground transition-colors"
                >
                  ← Retour aux stats
                </button>
                <FlashcardQuiz
                  cards={flashcards}
                  onGrade={handleGradeFlashcard}
                  onComplete={() => {
                    setQuizMode(false);
                    fetchFlashcards();
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* === PREPARATION TAB === */}
        {activeTab === 'preparation' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Préparation vs Adversaire</h2>
            <OpponentPrepView
              initialPrep={opponentPrep}
              onGenerate={handleGeneratePrep}
              generating={generatingPrep}
              error={prepError}
              isPro={isPro}
            />
          </div>
        )}
      </div>
    </div>
  );
}
