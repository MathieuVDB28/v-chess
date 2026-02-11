import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { getCurriculumTemplate } from '@/lib/curriculum/data';
import { WeekProgressData, EloBracket, CurriculumAdjustment } from '@/types/curriculum';

// PATCH /api/curriculum/progress - Update lesson completion status
export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { curriculumProgress: true },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    if (!user.curriculumProgress) {
      return NextResponse.json(
        { success: false, error: 'Aucun curriculum trouvé' },
        { status: 404 }
      );
    }

    const body = await req.json();
    const { weekNumber, lessonId, completed } = body;

    if (typeof weekNumber !== 'number' || typeof lessonId !== 'string' || typeof completed !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'Paramètres invalides' },
        { status: 400 }
      );
    }

    const progress = user.curriculumProgress;
    const weekProgress = progress.weekProgress as unknown as Record<number, WeekProgressData>;

    // Initialize week if not exists
    if (!weekProgress[weekNumber]) {
      weekProgress[weekNumber] = { lessons: {} };
    }

    // Update lesson completion
    weekProgress[weekNumber].lessons[lessonId] = completed;

    // Check if week is now complete
    const bracket = progress.eloBracket as EloBracket;
    const weeks = getCurriculumTemplate(bracket);
    const week = weeks.find(w => w.weekNumber === weekNumber);

    if (week) {
      const allLessonsComplete = week.lessons.every(
        l => weekProgress[weekNumber].lessons[l.id]
      );

      if (allLessonsComplete && !weekProgress[weekNumber].completedAt) {
        weekProgress[weekNumber].completedAt = new Date().toISOString();

        // Advance to next week if current week is complete
        if (progress.currentWeek === weekNumber && weekNumber < progress.totalWeeks) {
          await prisma.curriculumProgress.update({
            where: { id: progress.id },
            data: {
              currentWeek: weekNumber + 1,
              weekProgress: weekProgress as unknown as Prisma.InputJsonValue,
            },
          });
        } else {
          await prisma.curriculumProgress.update({
            where: { id: progress.id },
            data: {
              weekProgress: weekProgress as unknown as Prisma.InputJsonValue,
            },
          });
        }
      } else {
        await prisma.curriculumProgress.update({
          where: { id: progress.id },
          data: {
            weekProgress: weekProgress as unknown as Prisma.InputJsonValue,
          },
        });
      }
    }

    // Calculate overall progress
    let completedLessons = 0;
    let totalLessons = 0;

    for (const w of weeks) {
      for (const lesson of w.lessons) {
        totalLessons++;
        if (weekProgress[w.weekNumber]?.lessons?.[lesson.id]) {
          completedLessons++;
        }
      }
    }

    const overallProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    // Check if any adjustments are needed based on progress
    const adjustments = await checkForAdjustments(user.id, weekProgress, weeks);

    return NextResponse.json({
      success: true,
      weekProgress,
      currentWeek: progress.currentWeek,
      overallProgress,
      adjustments,
    });
  } catch (error) {
    console.error('Error updating progress:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la mise à jour de la progression' },
      { status: 500 }
    );
  }
}

// POST /api/curriculum/progress/advance - Manually advance to next week
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { curriculumProgress: true },
    });

    if (!user?.curriculumProgress) {
      return NextResponse.json(
        { success: false, error: 'Aucun curriculum trouvé' },
        { status: 404 }
      );
    }

    const body = await req.json();
    const { action } = body;

    if (action === 'advance') {
      const progress = user.curriculumProgress;

      if (progress.currentWeek >= progress.totalWeeks) {
        return NextResponse.json(
          { success: false, error: 'Vous êtes déjà à la dernière semaine' },
          { status: 400 }
        );
      }

      await prisma.curriculumProgress.update({
        where: { id: progress.id },
        data: { currentWeek: progress.currentWeek + 1 },
      });

      return NextResponse.json({
        success: true,
        currentWeek: progress.currentWeek + 1,
      });
    }

    if (action === 'reset') {
      await prisma.curriculumProgress.delete({
        where: { id: user.curriculumProgress.id },
      });

      return NextResponse.json({
        success: true,
        message: 'Curriculum réinitialisé',
      });
    }

    return NextResponse.json(
      { success: false, error: 'Action invalide' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error with progress action:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// Check if AI adjustments are needed based on progress
async function checkForAdjustments(
  userId: string,
  weekProgress: Record<number, WeekProgressData>,
  weeks: ReturnType<typeof getCurriculumTemplate>
): Promise<CurriculumAdjustment[]> {
  const adjustments: CurriculumAdjustment[] = [];

  // Analyze progress patterns
  let tacticsLessonsComplete = 0;
  let tacticsLessonsTotal = 0;
  let endgameLessonsComplete = 0;
  let endgameLessonsTotal = 0;

  for (const week of weeks) {
    for (const lesson of week.lessons) {
      if (lesson.category === 'tactics') {
        tacticsLessonsTotal++;
        if (weekProgress[week.weekNumber]?.lessons?.[lesson.id]) {
          tacticsLessonsComplete++;
        }
      }
      if (lesson.category === 'endgame') {
        endgameLessonsTotal++;
        if (weekProgress[week.weekNumber]?.lessons?.[lesson.id]) {
          endgameLessonsComplete++;
        }
      }
    }
  }

  // If tactics completion is low, suggest reinforcement
  const tacticsRate = tacticsLessonsTotal > 0 ? tacticsLessonsComplete / tacticsLessonsTotal : 0;
  if (tacticsRate < 0.5 && tacticsLessonsTotal >= 3) {
    adjustments.push({
      type: 'reinforce',
      category: 'tactics',
      reason: 'Vous semblez avoir des difficultés avec les tactiques. Pratiquez plus de puzzles.',
      suggestedResources: [
        {
          id: 'lichess-tactics-reinforce',
          name: 'Puzzles tactiques supplémentaires',
          url: 'https://lichess.org/training',
          type: 'lichess',
          duration: '15 min/jour',
        },
      ],
      createdAt: new Date().toISOString(),
    });
  }

  return adjustments;
}
