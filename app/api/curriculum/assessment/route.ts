import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { ASSESSMENT_PUZZLES, getEloBracket } from '@/lib/curriculum/data';
import { calculateAssessmentResults } from '@/lib/curriculum/lichessPuzzles';
import {
  AssessmentPuzzle,
  PuzzleAnswer,
  SkillScores,
  SkillProfile,
  AssessmentResult,
  PuzzleCategory,
} from '@/types/curriculum';

// GET /api/curriculum/assessment - Get assessment puzzles or existing results
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { skillAssessment: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    // Check if user already has an assessment
    if (user.skillAssessment) {
      const assessment = user.skillAssessment;
      const result: AssessmentResult = {
        id: assessment.id,
        scores: {
          tactics: assessment.tacticsScore,
          endgame: assessment.endgameScore,
          strategy: assessment.strategyScore,
          opening: assessment.openingScore,
          calculation: assessment.calculationScore,
          pattern: assessment.patternScore,
        },
        estimatedElo: assessment.estimatedElo,
        skillProfile: assessment.skillProfile as unknown as SkillProfile,
        totalQuestions: assessment.totalQuestions,
        correctAnswers: assessment.correctAnswers,
        avgTimePerQuestion: assessment.avgTimePerQuestion,
        answers: assessment.answers as unknown as PuzzleAnswer[],
        completedAt: assessment.createdAt.toISOString(),
      };

      return NextResponse.json({
        success: true,
        hasAssessment: true,
        assessment: result,
      });
    }

    // Return puzzles for new assessment
    const puzzles = shuffleArray([...ASSESSMENT_PUZZLES]).slice(0, 20);

    return NextResponse.json({
      success: true,
      hasAssessment: false,
      puzzles,
      totalQuestions: puzzles.length,
    });
  } catch (error) {
    console.error('Error fetching assessment:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// POST /api/curriculum/assessment - Submit assessment answers
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    const body = await req.json();
    const { answers } = body as { answers: PuzzleAnswer[] };

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Réponses invalides' },
        { status: 400 }
      );
    }

    // Calculate results
    const puzzles = ASSESSMENT_PUZZLES;
    const results = calculateAssessmentResults(answers, puzzles);

    // Generate skill profile based on scores
    const skillProfile = generateSkillProfile(results.scores, results.estimatedElo);

    // Calculate average time per question
    const avgTimePerQuestion = answers.reduce((sum, a) => sum + a.timeSpent, 0) / answers.length;
    const correctAnswers = answers.filter(a => a.correct).length;

    // Delete existing assessment if any
    await prisma.skillAssessment.deleteMany({
      where: { userId: user.id },
    });

    // Save new assessment
    const assessment = await prisma.skillAssessment.create({
      data: {
        userId: user.id,
        tacticsScore: results.scores.tactics,
        endgameScore: results.scores.endgame,
        strategyScore: results.scores.strategy,
        openingScore: results.scores.opening,
        calculationScore: results.scores.calculation,
        patternScore: results.scores.pattern,
        estimatedElo: results.estimatedElo,
        answers: answers as unknown as Prisma.InputJsonValue,
        skillProfile: skillProfile as unknown as Prisma.InputJsonValue,
        totalQuestions: answers.length,
        correctAnswers,
        avgTimePerQuestion,
      },
    });

    const result: AssessmentResult = {
      id: assessment.id,
      scores: results.scores,
      estimatedElo: results.estimatedElo,
      skillProfile,
      totalQuestions: answers.length,
      correctAnswers,
      avgTimePerQuestion,
      answers,
      completedAt: assessment.createdAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      assessment: result,
    });
  } catch (error) {
    console.error('Error submitting assessment:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la soumission de l\'évaluation' },
      { status: 500 }
    );
  }
}

// DELETE /api/curriculum/assessment - Reset assessment to retake
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    // Delete assessment and curriculum progress
    await prisma.skillAssessment.deleteMany({
      where: { userId: user.id },
    });

    await prisma.curriculumProgress.deleteMany({
      where: { userId: user.id },
    });

    return NextResponse.json({
      success: true,
      message: 'Évaluation réinitialisée',
    });
  } catch (error) {
    console.error('Error resetting assessment:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la réinitialisation' },
      { status: 500 }
    );
  }
}

// Helper function to generate skill profile from scores
function generateSkillProfile(scores: SkillScores, estimatedElo: number): SkillProfile {
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const recommendations: string[] = [];

  const categories: { key: keyof SkillScores; label: string }[] = [
    { key: 'tactics', label: 'Tactiques' },
    { key: 'endgame', label: 'Finales' },
    { key: 'strategy', label: 'Stratégie' },
    { key: 'opening', label: 'Ouvertures' },
    { key: 'calculation', label: 'Calcul' },
    { key: 'pattern', label: 'Reconnaissance de patterns' },
  ];

  // Sort categories by score
  const sorted = [...categories].sort((a, b) => scores[b.key] - scores[a.key]);

  // Top 2 are strengths
  for (let i = 0; i < Math.min(2, sorted.length); i++) {
    if (scores[sorted[i].key] >= 60) {
      strengths.push(sorted[i].label);
    }
  }

  // Bottom 2 are weaknesses
  for (let i = sorted.length - 1; i >= Math.max(0, sorted.length - 2); i--) {
    if (scores[sorted[i].key] < 60) {
      weaknesses.push(sorted[i].label);
    }
  }

  // Generate recommendations based on weaknesses
  for (const category of sorted.slice(-2)) {
    recommendations.push(getRecommendation(category.key, scores[category.key], estimatedElo));
  }

  // Add general recommendation based on ELO
  if (estimatedElo < 1000) {
    recommendations.push('Concentrez-vous sur les fondamentaux et évitez les gaffes en 1 coup');
  } else if (estimatedElo < 1200) {
    recommendations.push('Travaillez les tactiques de base quotidiennement');
  } else if (estimatedElo < 1400) {
    recommendations.push('Développez un répertoire d\'ouvertures solide');
  } else if (estimatedElo < 1600) {
    recommendations.push('Approfondissez la compréhension positionnelle');
  } else {
    recommendations.push('Travaillez le calcul avancé et la préparation d\'adversaires');
  }

  return {
    strengths: strengths.length > 0 ? strengths : ['Motivation à progresser'],
    weaknesses: weaknesses.length > 0 ? weaknesses : ['Consistance'],
    recommendations,
    estimatedEloRange: {
      min: Math.max(0, estimatedElo - 100),
      max: estimatedElo + 100,
    },
  };
}

function getRecommendation(category: keyof SkillScores, score: number, elo: number): string {
  const recs: Record<keyof SkillScores, string[]> = {
    tactics: [
      'Faites 15-20 puzzles tactiques par jour sur Lichess',
      'Concentrez-vous sur les fourchettes et les clouages',
    ],
    endgame: [
      'Étudiez les finales Roi+Pion fondamentales',
      'Pratiquez les positions Lucena et Philidor',
    ],
    strategy: [
      'Regardez des vidéos de Daniel Naroditsky sur la compréhension positionnelle',
      'Analysez des parties de joueurs classiques comme Capablanca',
    ],
    opening: [
      'Apprenez les principes d\'ouverture avant les variantes',
      'Choisissez 1-2 ouvertures à maîtriser pour chaque couleur',
    ],
    calculation: [
      'Pratiquez des puzzles en ne bougeant pas les pièces',
      'Calculez au moins 3 coups à l\'avance avant de jouer',
    ],
    pattern: [
      'Étudiez les patterns de mat classiques',
      'Familiarisez-vous avec les motifs tactiques récurrents',
    ],
  };

  return recs[category][score < 40 ? 0 : 1];
}

// Utility function to shuffle array
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
