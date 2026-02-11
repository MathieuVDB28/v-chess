import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import {
  checkOpponentPrepAccess,
  checkAIAnalysisLimit,
  incrementAIAnalysisUsage,
} from '@/lib/subscription/checkLimits';
import { generateWithAI } from '@/lib/groq';
import { analyzeOpponentOpenings } from '@/lib/ai/openingAnalyzer';
import {
  OPPONENT_PREP_SYSTEM_PROMPT,
  buildOpponentPrepPrompt,
} from '@/lib/ai/prompts';
import { OpponentPrepAnalysis } from '@/types/openings';

// GET /api/openings/opponent-prep?opponent=username - Get cached prep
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

    const opponent = req.nextUrl.searchParams.get('opponent');
    if (!opponent) {
      // Return all preps
      const preps = await prisma.opponentPrep.findMany({
        where: { userId: user.id },
        orderBy: { updatedAt: 'desc' },
      });

      return NextResponse.json({
        success: true,
        preps: preps.map(p => ({
          opponentName: p.opponentName,
          analysis: p.analysis as unknown as OpponentPrepAnalysis,
          updatedAt: p.updatedAt.toISOString(),
        })),
      });
    }

    const prep = await prisma.opponentPrep.findUnique({
      where: { userId_opponentName: { userId: user.id, opponentName: opponent.toLowerCase() } },
    });

    if (!prep) {
      return NextResponse.json({ success: true, prep: null });
    }

    return NextResponse.json({
      success: true,
      prep: prep.analysis as unknown as OpponentPrepAnalysis,
    });
  } catch (error) {
    console.error('Error fetching opponent prep:', error);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/openings/opponent-prep - Generate new prep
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

    // Check opponent prep access (PRO+ only)
    const accessCheck = await checkOpponentPrepAccess(user.id);
    if (!accessCheck.allowed) {
      return NextResponse.json(
        { success: false, error: accessCheck.reason, upgrade: accessCheck.upgrade },
        { status: 403 }
      );
    }

    // Check AI quota
    const limitCheck = await checkAIAnalysisLimit(user.id);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { success: false, error: limitCheck.reason, upgrade: limitCheck.upgrade, remaining: 0 },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { opponentUsername } = body as { opponentUsername: string };

    if (!opponentUsername || typeof opponentUsername !== 'string') {
      return NextResponse.json(
        { success: false, error: 'opponentUsername requis' },
        { status: 400 }
      );
    }

    const normalizedOpponent = opponentUsername.toLowerCase().trim();

    // Analyze opponent's openings
    const opponentData = await analyzeOpponentOpenings(normalizedOpponent, 100);

    if (opponentData.totalGames < 5) {
      return NextResponse.json(
        { success: false, error: 'Pas assez de parties pour cet adversaire (minimum 5)' },
        { status: 400 }
      );
    }

    // Generate AI analysis
    const prompt = buildOpponentPrepPrompt(
      normalizedOpponent,
      {
        asWhite: opponentData.asWhite.map(o => ({
          eco: o.eco,
          name: o.name,
          games: o.games,
          winrate: o.winrate,
          frequency: o.frequency,
        })),
        asBlack: opponentData.asBlack.map(o => ({
          eco: o.eco,
          name: o.name,
          games: o.games,
          winrate: o.winrate,
          frequency: o.frequency,
        })),
      },
      opponentData.totalGames
    );

    const responseContent = await generateWithAI(OPPONENT_PREP_SYSTEM_PROMPT, prompt);
    const aiAnalysis = JSON.parse(responseContent);

    const prepAnalysis: OpponentPrepAnalysis = {
      opponentName: normalizedOpponent,
      gamesAnalyzed: opponentData.totalGames,
      repertoire: {
        asWhite: opponentData.asWhite.slice(0, 10).map(o => ({
          eco: o.eco,
          name: o.name,
          games: o.games,
          winrate: o.winrate,
          frequency: o.frequency,
          moves: o.moves,
        })),
        asBlack: opponentData.asBlack.slice(0, 10).map(o => ({
          eco: o.eco,
          name: o.name,
          games: o.games,
          winrate: o.winrate,
          frequency: o.frequency,
          moves: o.moves,
        })),
      },
      weaknesses: aiAnalysis.weaknesses || [],
      surpriseLines: aiAnalysis.surpriseLines || [],
      recommendations: aiAnalysis.recommendations || [],
    };

    // Save/update prep
    await prisma.opponentPrep.upsert({
      where: {
        userId_opponentName: { userId: user.id, opponentName: normalizedOpponent },
      },
      update: {
        analysis: prepAnalysis as unknown as Prisma.InputJsonValue,
        metadata: {
          generatedAt: new Date().toISOString(),
          gamesAnalyzed: opponentData.totalGames,
        } as unknown as Prisma.InputJsonValue,
      },
      create: {
        userId: user.id,
        opponentName: normalizedOpponent,
        analysis: prepAnalysis as unknown as Prisma.InputJsonValue,
        metadata: {
          generatedAt: new Date().toISOString(),
          gamesAnalyzed: opponentData.totalGames,
        } as unknown as Prisma.InputJsonValue,
      },
    });

    await incrementAIAnalysisUsage(user.id);

    return NextResponse.json({
      success: true,
      prep: prepAnalysis,
      remaining: limitCheck.limit != null ? limitCheck.limit - (limitCheck.current || 0) - 1 : null,
    });
  } catch (error) {
    console.error('Error generating opponent prep:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la génération de la préparation' },
      { status: 500 }
    );
  }
}
