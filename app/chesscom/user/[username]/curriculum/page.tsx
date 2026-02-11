'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  GraduationCap,
  Lock,
  Archery,
  Trophy,
  Refresh,
  WarningTriangle,
  Check,
} from 'iconoir-react';
import {
  ChessboardQuiz,
  AssessmentResults,
  CurriculumWeekCard,
} from '@/app/components/curriculum';
import {
  AssessmentPuzzle,
  PuzzleAnswer,
  AssessmentResult,
  Curriculum,
  CurriculumProgressState,
} from '@/types/curriculum';

type PageState = 'loading' | 'needs-assessment' | 'taking-assessment' | 'has-assessment' | 'has-curriculum';

export default function CurriculumPage() {
  const params = useParams();
  const username = params?.username as string;
  const { data: session, status } = useSession();

  const [pageState, setPageState] = useState<PageState>('loading');
  const [puzzles, setPuzzles] = useState<AssessmentPuzzle[]>([]);
  const [assessment, setAssessment] = useState<AssessmentResult | null>(null);
  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);
  const [progress, setProgress] = useState<CurriculumProgressState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const isOwnProfile = session?.user?.chesscom_username?.toLowerCase() === username?.toLowerCase();

  // Fetch initial data
  const fetchData = useCallback(async () => {
    try {
      setError(null);

      // First check assessment status
      const assessmentRes = await fetch('/api/curriculum/assessment', {
        credentials: 'include',
      });

      if (!assessmentRes.ok) {
        throw new Error('Erreur lors du chargement de l\'évaluation');
      }

      const assessmentData = await assessmentRes.json();

      if (assessmentData.hasAssessment) {
        setAssessment(assessmentData.assessment);

        // Check for curriculum
        const curriculumRes = await fetch('/api/curriculum/plan', {
          credentials: 'include',
        });

        if (curriculumRes.ok) {
          const curriculumData = await curriculumRes.json();

          if (curriculumData.hasCurriculum) {
            setCurriculum(curriculumData.curriculum);
            setProgress(curriculumData.progress);
            setPageState('has-curriculum');
          } else {
            setPageState('has-assessment');
          }
        } else {
          setPageState('has-assessment');
        }
      } else {
        setPuzzles(assessmentData.puzzles || []);
        setPageState('needs-assessment');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Erreur lors du chargement des données');
      setPageState('needs-assessment');
    }
  }, []);

  useEffect(() => {
    if (status === 'authenticated' && isOwnProfile) {
      fetchData();
    } else if (status !== 'loading') {
      setPageState('needs-assessment');
    }
  }, [status, isOwnProfile, fetchData]);

  // Handle assessment completion
  const handleAssessmentComplete = async (answers: PuzzleAnswer[]) => {
    try {
      setError(null);
      const res = await fetch('/api/curriculum/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors de la soumission');
      }

      setAssessment(data.assessment);
      setPageState('has-assessment');
    } catch (err) {
      console.error('Error submitting assessment:', err);
      setError('Erreur lors de la soumission de l\'évaluation');
    }
  };

  // Start curriculum
  const startCurriculum = async () => {
    try {
      setError(null);
      setIsUpdating(true);

      const res = await fetch('/api/curriculum/plan', {
        method: 'POST',
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors de la création du curriculum');
      }

      setCurriculum(data.curriculum);
      setProgress(data.progress);
      setPageState('has-curriculum');
    } catch (err) {
      console.error('Error starting curriculum:', err);
      setError('Erreur lors de la création du curriculum');
    } finally {
      setIsUpdating(false);
    }
  };

  // Retake assessment
  const retakeAssessment = async () => {
    try {
      setError(null);
      setIsUpdating(true);

      const res = await fetch('/api/curriculum/assessment', {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!res.ok) {
        throw new Error('Erreur lors de la réinitialisation');
      }

      // Refetch puzzles
      const assessmentRes = await fetch('/api/curriculum/assessment', {
        credentials: 'include',
      });

      const data = await assessmentRes.json();
      setPuzzles(data.puzzles || []);
      setAssessment(null);
      setCurriculum(null);
      setProgress(null);
      setPageState('needs-assessment');
    } catch (err) {
      console.error('Error retaking assessment:', err);
      setError('Erreur lors de la réinitialisation');
    } finally {
      setIsUpdating(false);
    }
  };

  // Toggle lesson completion
  const toggleLessonComplete = async (
    weekNumber: number,
    lessonId: string,
    completed: boolean
  ) => {
    try {
      setIsUpdating(true);

      const res = await fetch('/api/curriculum/progress', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weekNumber, lessonId, completed }),
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors de la mise à jour');
      }

      // Update local state
      if (curriculum && progress) {
        const updatedWeeks = curriculum.weeks.map(week => {
          if (week.weekNumber === weekNumber) {
            return {
              ...week,
              lessons: week.lessons.map(lesson =>
                lesson.id === lessonId ? { ...lesson, completed } : lesson
              ),
            };
          }
          return week;
        });

        setCurriculum({ ...curriculum, weeks: updatedWeeks });
        setProgress({
          ...progress,
          weekProgress: data.weekProgress,
          overallProgress: data.overallProgress,
          currentWeek: data.currentWeek || progress.currentWeek,
        });
      }
    } catch (err) {
      console.error('Error updating progress:', err);
      setError('Erreur lors de la mise à jour');
    } finally {
      setIsUpdating(false);
    }
  };

  // Not authenticated or not own profile
  if (status !== 'loading' && (!session || !isOwnProfile)) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-gradient-to-br from-cyan-500/10 via-background to-background border-b border-cyan-500/10">
          <div className="container mx-auto px-4 py-8">
            <div className="flex items-center gap-3">
              <GraduationCap className="w-8 h-8 text-cyan-400" />
              <h1 className="text-4xl font-bold text-foreground">Curriculum</h1>
            </div>
            <p className="text-foreground/60 mt-2">Plan d&apos;études personnalisé</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <Lock className="w-16 h-16 text-foreground/30 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Accès réservé</h2>
            <p className="text-foreground/60">
              {!session
                ? 'Connectez-vous pour accéder à votre curriculum personnalisé.'
                : 'Le curriculum est uniquement disponible sur votre propre profil.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Loading
  if (pageState === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-foreground/60">Chargement du curriculum...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-cyan-500/10 via-background to-background border-b border-cyan-500/10">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <GraduationCap className="w-8 h-8 text-cyan-400" />
                <h1 className="text-4xl font-bold text-foreground">Curriculum</h1>
              </div>
              <p className="text-foreground/60 mt-2">
                {pageState === 'needs-assessment' && 'Évaluez vos compétences pour commencer'}
                {pageState === 'taking-assessment' && 'Évaluation en cours...'}
                {pageState === 'has-assessment' && 'Résultats de l\'évaluation'}
                {pageState === 'has-curriculum' && curriculum && (
                  `${curriculum.title} • ${progress?.overallProgress || 0}% complété`
                )}
              </p>
            </div>

            {pageState === 'has-curriculum' && progress && (
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-cyan-400">
                    {progress.overallProgress}%
                  </div>
                  <div className="text-sm text-foreground/60">Progression</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">
                    {progress.currentWeek}/{progress.totalWeeks}
                  </div>
                  <div className="text-sm text-foreground/60">Semaine</div>
                </div>
              </div>
            )}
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

        {/* Needs Assessment - Show start button */}
        {pageState === 'needs-assessment' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-card/50 backdrop-blur-sm border border-cyan-500/10 rounded-xl p-8 text-center">
              <Archery className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-4">Évaluation de Niveau</h2>
              <p className="text-foreground/70 mb-6">
                Avant de créer votre curriculum personnalisé, nous devons évaluer vos compétences
                actuelles. Résolvez 20 positions pour déterminer vos forces et faiblesses.
              </p>
              <button
                onClick={() => setPageState('taking-assessment')}
                className="flex items-center gap-2 px-6 py-3 mx-auto rounded-xl
                         bg-cyan-500 hover:bg-cyan-600 text-white font-medium
                         transition-all"
              >
                <GraduationCap className="w-5 h-5" />
                Commencer l&apos;évaluation
              </button>
            </div>
          </div>
        )}

        {/* Taking Assessment */}
        {pageState === 'taking-assessment' && puzzles.length > 0 && (
          <div className="max-w-2xl mx-auto">
            <ChessboardQuiz
              puzzles={puzzles}
              onComplete={handleAssessmentComplete}
              timePerPuzzle={60}
            />
          </div>
        )}

        {/* Has Assessment - Show results */}
        {pageState === 'has-assessment' && assessment && (
          <div className="max-w-3xl mx-auto">
            <AssessmentResults
              result={assessment}
              onStartCurriculum={startCurriculum}
              onRetakeAssessment={retakeAssessment}
            />
          </div>
        )}

        {/* Has Curriculum - Show weeks */}
        {pageState === 'has-curriculum' && curriculum && progress && (
          <div className="space-y-6">
            {/* Progress overview */}
            <div className="bg-card/50 backdrop-blur-sm border border-cyan-500/10 rounded-xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-xl font-bold">{curriculum.title}</h2>
                  <p className="text-foreground/60">{curriculum.description}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="flex items-center gap-2 text-sm text-foreground/60">
                      <Archery className="w-4 h-4" />
                      <span>ELO actuel</span>
                    </div>
                    <div className="font-bold text-foreground">{curriculum.startElo}</div>
                  </div>
                  <div className="text-2xl text-foreground/30">→</div>
                  <div className="text-center">
                    <div className="flex items-center gap-2 text-sm text-foreground/60">
                      <Trophy className="w-4 h-4" />
                      <span>Objectif</span>
                    </div>
                    <div className="font-bold text-cyan-400">{curriculum.targetElo}</div>
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-background/50 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-green-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress.overallProgress}%` }}
                />
              </div>
              <div className="flex justify-between text-sm text-foreground/60 mt-2">
                <span>Progression globale</span>
                <span>{progress.overallProgress}%</span>
              </div>
            </div>

            {/* Weeks */}
            <div className="space-y-4">
              {curriculum.weeks.map((week) => (
                <CurriculumWeekCard
                  key={week.weekNumber}
                  week={week}
                  isCurrentWeek={week.weekNumber === progress.currentWeek}
                  isLocked={week.weekNumber > progress.currentWeek + 1}
                  onToggleLessonComplete={toggleLessonComplete}
                  isLoading={isUpdating}
                />
              ))}
            </div>

            {/* Actions */}
            <div className="flex justify-center gap-4 pt-4">
              <button
                onClick={retakeAssessment}
                disabled={isUpdating}
                className="flex items-center gap-2 px-4 py-2 rounded-xl
                         bg-foreground/10 hover:bg-foreground/20 text-foreground
                         transition-all disabled:opacity-50"
              >
                <Refresh className="w-4 h-4" />
                Refaire l&apos;évaluation
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
