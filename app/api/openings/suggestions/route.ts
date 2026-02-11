import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { checkAIAnalysisLimit, incrementAIAnalysisUsage } from '@/lib/subscription/checkLimits';
import { generateWithAI } from '@/lib/groq';
import {
  REPERTOIRE_SUGGESTIONS_SYSTEM_PROMPT,
  buildRepertoireSuggestionsPrompt,
} from '@/lib/ai/prompts';
import { RepertoireSuggestionsAnalysis, OpeningLineData } from '@/types/openings';

// GET /api/openings/suggestions - Get saved suggestions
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

    const analysis = await prisma.aIAnalysis.findFirst({
      where: { userId: user.id, type: 'repertoire_suggestions' },
      orderBy: { createdAt: 'desc' },
    });

    if (!analysis) {
      return NextResponse.json({ success: true, analysis: null });
    }

    return NextResponse.json({
      success: true,
      analysis: analysis.content as unknown as RepertoireSuggestionsAnalysis,
    });
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/openings/suggestions - Generate AI suggestions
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

    // Check AI quota
    const limitCheck = await checkAIAnalysisLimit(user.id);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { success: false, error: limitCheck.reason, upgrade: limitCheck.upgrade, remaining: 0 },
        { status: 403 }
      );
    }

    // Need existing repertoire
    const repertoires = await prisma.openingRepertoire.findMany({
      where: { userId: user.id },
      include: { lines: true },
    });

    if (repertoires.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Construisez d\'abord votre répertoire avant de demander des suggestions.' },
        { status: 400 }
      );
    }

    // Build prompt data
    const repertoireData = repertoires.map(rep => ({
      color: rep.color,
      lines: rep.lines.map(line => ({
        eco: line.eco,
        name: line.name,
        games: (line.stats as unknown as OpeningLineData['stats']).games,
        winrate: (line.stats as unknown as OpeningLineData['stats']).winrate,
        moves: line.moves,
      })),
    }));

    // Estimate avg rating from line stats
    const allStats = repertoires.flatMap(r =>
      r.lines.map(l => (l.stats as unknown as OpeningLineData['stats']).avgOpponentRating)
    );
    const avgRating = allStats.length > 0
      ? Math.round(allStats.reduce((s, r) => s + r, 0) / allStats.length)
      : 1200;

    const prompt = buildRepertoireSuggestionsPrompt(
      repertoireData,
      user.chesscom_username || 'Player',
      avgRating
    );

    const responseContent = await generateWithAI(REPERTOIRE_SUGGESTIONS_SYSTEM_PROMPT, prompt);
    const suggestionsResult: RepertoireSuggestionsAnalysis = JSON.parse(responseContent);

    // Save to DB
    await prisma.aIAnalysis.create({
      data: {
        userId: user.id,
        type: 'repertoire_suggestions',
        content: suggestionsResult as unknown as Prisma.InputJsonValue,
        metadata: {
          generatedAt: new Date().toISOString(),
          linesAnalyzed: repertoires.reduce((sum, r) => sum + r.lines.length, 0),
        } as unknown as Prisma.InputJsonValue,
      },
    });

    await incrementAIAnalysisUsage(user.id);

    return NextResponse.json({
      success: true,
      analysis: suggestionsResult,
      remaining: limitCheck.limit != null ? limitCheck.limit - (limitCheck.current || 0) - 1 : null,
    });
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la génération des suggestions' },
      { status: 500 }
    );
  }
}
