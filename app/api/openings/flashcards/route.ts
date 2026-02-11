import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { checkFlashcardLimit } from '@/lib/subscription/checkLimits';
import { calculateSM2, getMasteryLevel } from '@/lib/ai/spacedRepetition';
import { FlashcardData, FlashcardGrade, FlashcardStats, OpeningLineData } from '@/types/openings';

// GET /api/openings/flashcards?due=true - Get flashcards + stats
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    const dueOnly = req.nextUrl.searchParams.get('due') === 'true';

    const where: { userId: string; nextReviewDate?: { lte: Date } } = { userId: user.id };
    if (dueOnly) {
      where.nextReviewDate = { lte: new Date() };
    }

    const flashcards = await prisma.openingFlashcard.findMany({
      where,
      include: {
        openingLine: true,
      },
      orderBy: { nextReviewDate: 'asc' },
    });

    const cards = flashcards.map(fc => ({
      id: fc.id,
      openingLineId: fc.openingLineId,
      easinessFactor: fc.easinessFactor,
      interval: fc.interval,
      repetitions: fc.repetitions,
      nextReviewDate: fc.nextReviewDate.toISOString(),
      lastReviewDate: fc.lastReviewDate?.toISOString() || null,
      totalReviews: fc.totalReviews,
      correctReviews: fc.correctReviews,
      masteryLevel: getMasteryLevel(fc.repetitions, fc.easinessFactor, fc.interval),
      line: {
        id: fc.openingLine.id,
        eco: fc.openingLine.eco,
        name: fc.openingLine.name,
        color: fc.openingLine.color as 'white' | 'black',
        moves: fc.openingLine.moves,
        depth: fc.openingLine.depth,
        stats: fc.openingLine.stats as unknown as OpeningLineData['stats'],
        isMainLine: fc.openingLine.isMainLine,
      },
    }));

    // Compute stats
    const allFlashcards = await prisma.openingFlashcard.findMany({
      where: { userId: user.id },
    });

    const now = new Date();
    const stats: FlashcardStats = {
      totalCards: allFlashcards.length,
      dueToday: allFlashcards.filter(f => f.nextReviewDate <= now).length,
      mastered: allFlashcards.filter(f =>
        getMasteryLevel(f.repetitions, f.easinessFactor, f.interval) === 'mastered'
      ).length,
      learning: allFlashcards.filter(f => {
        const level = getMasteryLevel(f.repetitions, f.easinessFactor, f.interval);
        return level === 'learning' || level === 'reviewing';
      }).length,
      newCards: allFlashcards.filter(f =>
        getMasteryLevel(f.repetitions, f.easinessFactor, f.interval) === 'new'
      ).length,
      averageAccuracy: allFlashcards.length > 0
        ? allFlashcards.reduce((sum, f) =>
            sum + (f.totalReviews > 0 ? (f.correctReviews / f.totalReviews) * 100 : 0), 0
          ) / allFlashcards.length
        : 0,
    };

    return NextResponse.json({ success: true, cards, stats });
  } catch (error) {
    console.error('Error fetching flashcards:', error);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/openings/flashcards - Submit a review result
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    const body = await req.json();
    const { flashcardId, grade } = body as { flashcardId: string; grade: FlashcardGrade };

    if (!flashcardId || grade === undefined || grade < 0 || grade > 5) {
      return NextResponse.json(
        { error: 'flashcardId et grade (0-5) requis' },
        { status: 400 }
      );
    }

    // Verify ownership
    const flashcard = await prisma.openingFlashcard.findFirst({
      where: { id: flashcardId, userId: user.id },
    });
    if (!flashcard) {
      return NextResponse.json({ error: 'Flashcard non trouvée' }, { status: 404 });
    }

    // Apply SM-2 algorithm
    const result = calculateSM2(
      grade as FlashcardGrade,
      flashcard.easinessFactor,
      flashcard.interval,
      flashcard.repetitions
    );

    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + result.interval);

    const isCorrect = grade >= 3;

    await prisma.openingFlashcard.update({
      where: { id: flashcardId },
      data: {
        easinessFactor: result.easinessFactor,
        interval: result.interval,
        repetitions: result.repetitions,
        nextReviewDate,
        lastReviewDate: new Date(),
        totalReviews: { increment: 1 },
        correctReviews: isCorrect ? { increment: 1 } : undefined,
      },
    });

    return NextResponse.json({
      success: true,
      result: {
        ...result,
        nextReviewDate: nextReviewDate.toISOString(),
        masteryLevel: getMasteryLevel(result.repetitions, result.easinessFactor, result.interval),
      },
    });
  } catch (error) {
    console.error('Error reviewing flashcard:', error);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}

// PATCH /api/openings/flashcards - Create flashcards for lines
export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    const body = await req.json();
    const { lineIds } = body as { lineIds: string[] };

    if (!lineIds || !Array.isArray(lineIds) || lineIds.length === 0) {
      return NextResponse.json({ error: 'lineIds requis (array)' }, { status: 400 });
    }

    // Check flashcard limit
    const limitCheck = await checkFlashcardLimit(user.id);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { success: false, error: limitCheck.reason, upgrade: limitCheck.upgrade },
        { status: 403 }
      );
    }

    // Verify ownership and filter lines that don't already have flashcards
    const lines = await prisma.openingLine.findMany({
      where: {
        id: { in: lineIds },
        userId: user.id,
        flashcard: null, // No existing flashcard
      },
    });

    if (lines.length === 0) {
      return NextResponse.json({
        success: true,
        created: 0,
        message: 'Toutes les lignes sélectionnées ont déjà des flashcards',
      });
    }

    // Check if adding these would exceed limit
    if (limitCheck.limit !== null && limitCheck.limit !== undefined) {
      const remaining = limitCheck.limit - (limitCheck.current || 0);
      if (lines.length > remaining) {
        return NextResponse.json(
          {
            success: false,
            error: `Vous ne pouvez créer que ${remaining} flashcard(s) supplémentaire(s). Passez à PRO pour des flashcards illimitées.`,
            upgrade: true,
          },
          { status: 403 }
        );
      }
    }

    // Create flashcards
    await prisma.openingFlashcard.createMany({
      data: lines.map(line => ({
        userId: user.id,
        openingLineId: line.id,
      })),
    });

    return NextResponse.json({ success: true, created: lines.length });
  } catch (error) {
    console.error('Error creating flashcards:', error);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}
