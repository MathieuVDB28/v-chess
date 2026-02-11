import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { checkAIAnalysisLimit, incrementAIAnalysisUsage } from '@/lib/subscription/checkLimits';
import { buildRepertoire } from '@/lib/ai/openingAnalyzer';
import { OpeningRepertoireData, OpeningLineData } from '@/types/openings';
import { getMasteryLevel } from '@/lib/ai/spacedRepetition';

// GET /api/openings/repertoire - Get saved repertoires (both colors)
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

    const repertoires = await prisma.openingRepertoire.findMany({
      where: { userId: user.id },
      include: {
        lines: {
          include: { flashcard: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    const result: OpeningRepertoireData[] = repertoires.map(rep => ({
      id: rep.id,
      color: rep.color as 'white' | 'black',
      tree: rep.tree as unknown as OpeningRepertoireData['tree'],
      metadata: rep.metadata as unknown as OpeningRepertoireData['metadata'],
      lines: rep.lines.map(line => ({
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
      })),
      updatedAt: rep.updatedAt.toISOString(),
    }));

    return NextResponse.json({ success: true, repertoires: result });
  } catch (error) {
    console.error('Error fetching repertoire:', error);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/openings/repertoire - Build/rebuild repertoire from games
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { usageQuota: true },
    });
    if (!user) {
      return NextResponse.json({ success: false, error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    if (!user.chesscom_username) {
      return NextResponse.json(
        { success: false, error: 'Aucun nom d\'utilisateur Chess.com configuré' },
        { status: 400 }
      );
    }

    // Check AI quota (building repertoire counts as an analysis)
    const limitCheck = await checkAIAnalysisLimit(user.id);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { success: false, error: limitCheck.reason, upgrade: limitCheck.upgrade, remaining: 0 },
        { status: 403 }
      );
    }

    // Build repertoire
    const repertoireData = await buildRepertoire(user.chesscom_username, 200);

    const metadata = {
      gamesAnalyzed: repertoireData.gamesAnalyzed,
      dateRange: repertoireData.dateRange,
      lastUpdated: new Date().toISOString(),
    };

    // Upsert both colors
    for (const color of ['white', 'black'] as const) {
      const data = repertoireData[color];

      // Delete existing lines for this repertoire first
      const existing = await prisma.openingRepertoire.findUnique({
        where: { userId_color: { userId: user.id, color } },
      });
      if (existing) {
        await prisma.openingLine.deleteMany({ where: { repertoireId: existing.id } });
      }

      const repertoire = await prisma.openingRepertoire.upsert({
        where: { userId_color: { userId: user.id, color } },
        update: {
          tree: data.tree as unknown as Prisma.InputJsonValue,
          metadata: metadata as unknown as Prisma.InputJsonValue,
        },
        create: {
          userId: user.id,
          color,
          tree: data.tree as unknown as Prisma.InputJsonValue,
          metadata: metadata as unknown as Prisma.InputJsonValue,
        },
      });

      // Create lines
      if (data.lines.length > 0) {
        await prisma.openingLine.createMany({
          data: data.lines.map(line => ({
            userId: user.id,
            repertoireId: repertoire.id,
            eco: line.eco,
            name: line.name,
            color: line.color,
            moves: line.moves,
            depth: line.depth,
            stats: line.stats as unknown as Prisma.InputJsonValue,
            isMainLine: line.isMainLine,
          })),
        });
      }
    }

    // Increment AI usage
    await incrementAIAnalysisUsage(user.id);

    // Fetch fresh data to return
    const repertoires = await prisma.openingRepertoire.findMany({
      where: { userId: user.id },
      include: {
        lines: {
          include: { flashcard: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    const result: OpeningRepertoireData[] = repertoires.map(rep => ({
      id: rep.id,
      color: rep.color as 'white' | 'black',
      tree: rep.tree as unknown as OpeningRepertoireData['tree'],
      metadata: rep.metadata as unknown as OpeningRepertoireData['metadata'],
      lines: rep.lines.map(line => ({
        id: line.id,
        eco: line.eco,
        name: line.name,
        color: line.color as 'white' | 'black',
        moves: line.moves,
        depth: line.depth,
        stats: line.stats as unknown as OpeningLineData['stats'],
        isMainLine: line.isMainLine,
        flashcard: null,
      })),
      updatedAt: rep.updatedAt.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      repertoires: result,
      remaining: limitCheck.limit != null ? limitCheck.limit - (limitCheck.current || 0) - 1 : null,
    });
  } catch (error) {
    console.error('Error building repertoire:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la construction du répertoire' },
      { status: 500 }
    );
  }
}
