import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { getCurriculumTemplate, getEloBracket, getBracketTitle, getBracketEloRange } from '@/lib/curriculum/data';
import {
  Curriculum,
  CurriculumProgressState,
  WeekProgressData,
  EloBracket,
} from '@/types/curriculum';

// GET /api/curriculum/plan - Get user's curriculum plan and progress
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        skillAssessment: true,
        curriculumProgress: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    // If no assessment, user needs to complete it first
    if (!user.skillAssessment) {
      return NextResponse.json({
        success: true,
        needsAssessment: true,
        message: 'Vous devez d\'abord compléter l\'évaluation de niveau.',
      });
    }

    // If no curriculum progress, generate one
    if (!user.curriculumProgress) {
      return NextResponse.json({
        success: true,
        hasCurriculum: false,
        estimatedElo: user.skillAssessment.estimatedElo,
        message: 'Cliquez sur "Démarrer le curriculum" pour générer votre plan d\'études.',
      });
    }

    // Return curriculum with progress
    const progress = user.curriculumProgress;
    const bracket = progress.eloBracket as EloBracket;
    const weeks = getCurriculumTemplate(bracket);

    // Calculate overall progress
    const weekProgress = progress.weekProgress as unknown as Record<number, WeekProgressData>;
    let completedLessons = 0;
    let totalLessons = 0;

    for (const week of weeks) {
      for (const lesson of week.lessons) {
        totalLessons++;
        if (weekProgress[week.weekNumber]?.lessons?.[lesson.id]) {
          completedLessons++;
        }
      }
    }

    const curriculum: Curriculum = {
      id: progress.id,
      bracket,
      startElo: progress.currentElo,
      targetElo: progress.targetElo,
      title: `Curriculum ${getBracketTitle(bracket)}`,
      description: `Plan d'études pour progresser de ${progress.currentElo} à ${progress.targetElo} ELO`,
      weeks: weeks.map(week => ({
        ...week,
        completed: isWeekCompleted(week.weekNumber, weekProgress, week.lessons.length),
        lessons: week.lessons.map(lesson => ({
          ...lesson,
          completed: weekProgress[week.weekNumber]?.lessons?.[lesson.id] || false,
        })),
      })),
      totalDuration: `${weeks.length} semaines`,
      createdAt: progress.createdAt.toISOString(),
    };

    const progressState: CurriculumProgressState = {
      currentWeek: progress.currentWeek,
      totalWeeks: progress.totalWeeks,
      weekProgress,
      overallProgress: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
      startedAt: progress.startedAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      hasCurriculum: true,
      curriculum,
      progress: progressState,
      adjustments: progress.adjustments || [],
    });
  } catch (error) {
    console.error('Error fetching curriculum:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// POST /api/curriculum/plan - Generate a new curriculum based on assessment
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { skillAssessment: true },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    if (!user.skillAssessment) {
      return NextResponse.json(
        { success: false, error: 'Vous devez d\'abord compléter l\'évaluation de niveau.' },
        { status: 400 }
      );
    }

    const estimatedElo = user.skillAssessment.estimatedElo;
    const bracket = getEloBracket(estimatedElo);
    const bracketRange = getBracketEloRange(bracket);
    const weeks = getCurriculumTemplate(bracket);

    // Target ELO is the upper bound of the next bracket
    const targetElo = bracketRange.max + 200;

    // Initialize week progress
    const weekProgress: Record<number, WeekProgressData> = {};
    for (const week of weeks) {
      const lessons: Record<string, boolean> = {};
      for (const lesson of week.lessons) {
        lessons[lesson.id] = false;
      }
      weekProgress[week.weekNumber] = { lessons };
    }

    // Delete existing curriculum if any
    await prisma.curriculumProgress.deleteMany({
      where: { userId: user.id },
    });

    // Create new curriculum progress
    const progress = await prisma.curriculumProgress.create({
      data: {
        userId: user.id,
        currentElo: estimatedElo,
        targetElo,
        eloBracket: bracket,
        currentWeek: 1,
        totalWeeks: weeks.length,
        weekProgress: weekProgress as unknown as Prisma.InputJsonValue,
        startedAt: new Date(),
      },
    });

    const curriculum: Curriculum = {
      id: progress.id,
      bracket,
      startElo: estimatedElo,
      targetElo,
      title: `Curriculum ${getBracketTitle(bracket)}`,
      description: `Plan d'études pour progresser de ${estimatedElo} à ${targetElo} ELO`,
      weeks: weeks.map(week => ({
        ...week,
        completed: false,
        lessons: week.lessons.map(lesson => ({
          ...lesson,
          completed: false,
        })),
      })),
      totalDuration: `${weeks.length} semaines`,
      createdAt: progress.createdAt.toISOString(),
    };

    const progressState: CurriculumProgressState = {
      currentWeek: 1,
      totalWeeks: weeks.length,
      weekProgress,
      overallProgress: 0,
      startedAt: progress.startedAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      curriculum,
      progress: progressState,
    });
  } catch (error) {
    console.error('Error creating curriculum:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la création du curriculum' },
      { status: 500 }
    );
  }
}

// Helper function to check if a week is completed
function isWeekCompleted(
  weekNumber: number,
  weekProgress: Record<number, WeekProgressData>,
  totalLessons: number
): boolean {
  const week = weekProgress[weekNumber];
  if (!week?.lessons) return false;

  const completedCount = Object.values(week.lessons).filter(Boolean).length;
  return completedCount >= totalLessons;
}
