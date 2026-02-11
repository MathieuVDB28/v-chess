import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { OpeningLineData } from '@/types/openings';
import { getMasteryLevel } from '@/lib/ai/spacedRepetition';

// GET /api/openings/lines?color=white|black - Get lines for a repertoire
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

    const color = req.nextUrl.searchParams.get('color');
    const where: { userId: string; color?: string } = { userId: user.id };
    if (color === 'white' || color === 'black') {
      where.color = color;
    }

    const lines = await prisma.openingLine.findMany({
      where,
      include: { flashcard: true },
      orderBy: [{ isMainLine: 'desc' }, { createdAt: 'desc' }],
    });

    const result: OpeningLineData[] = lines.map(line => ({
      id: line.id,
      eco: line.eco,
      name: line.name,
      color: line.color as 'white' | 'black',
      moves: line.moves,
      depth: line.depth,
      stats: line.stats as unknown as OpeningLineData['stats'],
      isMainLine: line.isMainLine,
      flashcard: line.flashcard ? {
        id: line.flashcard.id,
        openingLineId: line.flashcard.openingLineId,
        easinessFactor: line.flashcard.easinessFactor,
        interval: line.flashcard.interval,
        repetitions: line.flashcard.repetitions,
        nextReviewDate: line.flashcard.nextReviewDate.toISOString(),
        lastReviewDate: line.flashcard.lastReviewDate?.toISOString() || null,
        totalReviews: line.flashcard.totalReviews,
        correctReviews: line.flashcard.correctReviews,
        masteryLevel: getMasteryLevel(
          line.flashcard.repetitions,
          line.flashcard.easinessFactor,
          line.flashcard.interval
        ),
      } : null,
    }));

    return NextResponse.json({ success: true, lines: result });
  } catch (error) {
    console.error('Error fetching lines:', error);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}

// PATCH /api/openings/lines - Toggle isMainLine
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
    const { lineId, isMainLine } = body;

    if (!lineId || typeof isMainLine !== 'boolean') {
      return NextResponse.json({ error: 'lineId et isMainLine requis' }, { status: 400 });
    }

    // Verify ownership
    const line = await prisma.openingLine.findFirst({
      where: { id: lineId, userId: user.id },
    });
    if (!line) {
      return NextResponse.json({ error: 'Ligne non trouvée' }, { status: 404 });
    }

    await prisma.openingLine.update({
      where: { id: lineId },
      data: { isMainLine },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating line:', error);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}
