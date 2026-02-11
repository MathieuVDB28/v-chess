'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  Brain,
  Refresh,
  Sparks,
  Shield,
  WarningTriangle,
  Check,
  Lock,
} from 'iconoir-react';
import StyleRadarChart from '@/app/components/ai/StyleRadarChart';
import InsightCard from '@/app/components/ai/InsightCard';
import AnalysisQuotaBadge from '@/app/components/ai/AnalysisQuotaBadge';
import {
  StyleAnalysis,
  InsightsAnalysis,
  AnalyzeStyleResponse,
  InsightsResponse,
  AIQuotaStatus,
} from '@/types/ai';

export default function InsightsPage() {
  const params = useParams();
  const username = params?.username as string;
  const { data: session, status } = useSession();

  const [styleAnalysis, setStyleAnalysis] = useState<StyleAnalysis | null>(null);
  const [insights, setInsights] = useState<InsightsAnalysis | null>(null);
  const [quota, setQuota] = useState<AIQuotaStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingStyle, setGeneratingStyle] = useState(false);
  const [generatingInsights, setGeneratingInsights] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOwnProfile = session?.user?.chesscom_username?.toLowerCase() === username?.toLowerCase();

  // Fetch quota info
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
      }
    } catch (err) {
      console.error('Error fetching quota:', err);
    }
  }, []);

  // Fetch existing analyses
  const fetchAnalyses = useCallback(async () => {
    try {
      setLoading(true);
      const [styleRes, insightsRes] = await Promise.all([
        fetch('/api/ai/analyze-style', { credentials: 'include' }),
        fetch('/api/ai/insights', { credentials: 'include' }),
      ]);

      if (styleRes.ok) {
        const styleData: AnalyzeStyleResponse = await styleRes.json();
        if (styleData.analysis) {
          setStyleAnalysis(styleData.analysis);
        }
      }

      if (insightsRes.ok) {
        const insightsData: InsightsResponse = await insightsRes.json();
        if (insightsData.insights) {
          setInsights(insightsData.insights);
        }
      }
    } catch (err) {
      console.error('Error fetching analyses:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'authenticated' && isOwnProfile) {
      fetchAnalyses();
      fetchQuota();
    } else if (status !== 'loading') {
      setLoading(false);
    }
  }, [status, isOwnProfile, fetchAnalyses, fetchQuota]);

  // Generate style analysis
  const generateStyleAnalysis = async () => {
    setGeneratingStyle(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/analyze-style', { method: 'POST', credentials: 'include' });
      const data: AnalyzeStyleResponse = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Erreur lors de la génération');
        return;
      }

      if (data.analysis) {
        setStyleAnalysis(data.analysis);
      }
      fetchQuota();
    } catch (err) {
      setError('Erreur de connexion');
    } finally {
      setGeneratingStyle(false);
    }
  };

  // Generate insights
  const generateInsights = async () => {
    setGeneratingInsights(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/insights', { method: 'POST', credentials: 'include' });
      const data: InsightsResponse = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Erreur lors de la génération');
        return;
      }

      if (data.insights) {
        setInsights(data.insights);
      }
      fetchQuota();
    } catch (err) {
      setError('Erreur de connexion');
    } finally {
      setGeneratingInsights(false);
    }
  };

  // Not authenticated or not own profile
  if (status !== 'loading' && (!session || !isOwnProfile)) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-gradient-to-br from-purple-500/10 via-background to-background border-b border-purple-500/10">
          <div className="container mx-auto px-4 py-8">
            <div className="flex items-center gap-3">
              <Brain className="w-8 h-8 text-purple-400" />
              <h1 className="text-4xl font-bold text-foreground">Coach IA</h1>
            </div>
            <p className="text-foreground/60 mt-2">Analyse personnalisée de votre style de jeu</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <Lock className="w-16 h-16 text-foreground/30 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Accès réservé</h2>
            <p className="text-foreground/60">
              {!session
                ? 'Connectez-vous pour accéder au Coach IA personnalisé.'
                : 'Le Coach IA est uniquement disponible sur votre propre profil.'}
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
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-400 mx-auto mb-4"></div>
          <p className="text-foreground/60">Chargement du Coach IA...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-purple-500/10 via-background to-background border-b border-purple-500/10">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <Brain className="w-8 h-8 text-purple-400" />
                <h1 className="text-4xl font-bold text-foreground">Coach IA</h1>
              </div>
              <p className="text-foreground/60 mt-2">
                Analyse personnalisée basée sur vos {insights?.gamesAnalyzed || 100} dernières parties
              </p>
            </div>
            <AnalysisQuotaBadge quota={quota} />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Error display */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3">
            <WarningTriangle className="w-5 h-5 text-red-400" />
            <span className="text-red-400">{error}</span>
          </div>
        )}

        {/* Style Analysis Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Sparks className="w-6 h-6 text-purple-400" />
              Profil de Style
            </h2>
            <button
              onClick={generateStyleAnalysis}
              disabled={generatingStyle || !!(quota && !quota.isUnlimited && (quota.remaining ?? 0) <= 0)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg
                       bg-purple-500/20 hover:bg-purple-500/30 text-purple-400
                       border border-purple-500/30 transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Refresh className={`w-4 h-4 ${generatingStyle ? 'animate-spin' : ''}`} />
              {generatingStyle ? 'Analyse en cours...' : styleAnalysis ? 'Actualiser' : 'Analyser'}
            </button>
          </div>

          {styleAnalysis ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Radar Chart */}
              <div className="bg-card/50 backdrop-blur-sm border border-purple-500/10 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Compétences</h3>
                <StyleRadarChart radarData={styleAnalysis.radarData} />
              </div>

              {/* Style Description */}
              <div className="bg-card/50 backdrop-blur-sm border border-purple-500/10 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`px-3 py-1 rounded-full text-sm font-medium
                    ${styleAnalysis.playingStyle === 'aggressive'
                      ? 'bg-red-500/20 text-red-400'
                      : styleAnalysis.playingStyle === 'defensive'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                    Style {styleAnalysis.playingStyle === 'aggressive' ? 'Agressif'
                      : styleAnalysis.playingStyle === 'defensive' ? 'Défensif' : 'Équilibré'}
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium
                    ${styleAnalysis.timeManagement === 'excellent' || styleAnalysis.timeManagement === 'good'
                      ? 'bg-green-500/20 text-green-400'
                      : styleAnalysis.timeManagement === 'average'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                    Gestion du temps : {styleAnalysis.timeManagement}
                  </div>
                </div>

                <p className="text-foreground/80 mb-6">{styleAnalysis.styleDescription}</p>

                {/* Strengths */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-foreground/60 mb-2 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-400" />
                    Forces
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {styleAnalysis.strengths.map((s, i) => (
                      <span key={i} className="px-3 py-1 bg-green-500/10 text-green-400 rounded-lg text-sm">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Weaknesses */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-foreground/60 mb-2 flex items-center gap-2">
                    <WarningTriangle className="w-4 h-4 text-orange-400" />
                    Points à améliorer
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {styleAnalysis.weaknesses.map((w, i) => (
                      <span key={i} className="px-3 py-1 bg-orange-500/10 text-orange-400 rounded-lg text-sm">
                        {w}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                <div>
                  <h4 className="text-sm font-semibold text-foreground/60 mb-2 flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    Recommandations
                  </h4>
                  <ul className="space-y-2">
                    {styleAnalysis.recommendations.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                        <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-card/50 backdrop-blur-sm border border-purple-500/10 rounded-xl p-12 text-center">
              <Brain className="w-16 h-16 text-purple-400/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucune analyse de style</h3>
              <p className="text-foreground/60 mb-4">
                Cliquez sur &quot;Analyser&quot; pour générer votre profil de joueur personnalisé.
              </p>
            </div>
          )}
        </section>

        {/* Insights Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-400" />
              Conseils Personnalisés
            </h2>
            <button
              onClick={generateInsights}
              disabled={generatingInsights || !!(quota && !quota.isUnlimited && (quota.remaining ?? 0) <= 0)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg
                       bg-purple-500/20 hover:bg-purple-500/30 text-purple-400
                       border border-purple-500/30 transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Refresh className={`w-4 h-4 ${generatingInsights ? 'animate-spin' : ''}`} />
              {generatingInsights ? 'Génération...' : insights ? 'Actualiser' : 'Générer'}
            </button>
          </div>

          {insights && insights.insights.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.insights.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          ) : (
            <div className="bg-card/50 backdrop-blur-sm border border-purple-500/10 rounded-xl p-12 text-center">
              <Brain className="w-16 h-16 text-purple-400/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucun conseil disponible</h3>
              <p className="text-foreground/60 mb-4">
                Cliquez sur &quot;Générer&quot; pour obtenir des conseils personnalisés basés sur vos parties.
              </p>
            </div>
          )}

          {insights && (
            <p className="text-foreground/40 text-sm mt-4 text-center">
              Basé sur {insights.gamesAnalyzed} parties du{' '}
              {new Date(insights.dateRange.from).toLocaleDateString('fr-FR')} au{' '}
              {new Date(insights.dateRange.to).toLocaleDateString('fr-FR')}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
