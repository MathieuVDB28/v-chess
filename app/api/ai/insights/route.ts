import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { checkAIAnalysisLimit, incrementAIAnalysisUsage } from '@/lib/subscription/checkLimits';
import { generateWithAI } from '@/lib/groq';
import { analyzePlayerGames } from '@/lib/ai/gameAnalyzer';
import { INSIGHTS_SYSTEM_PROMPT, buildInsightsPrompt } from '@/lib/ai/prompts';
import { InsightsAnalysis, InsightsResponse } from '@/types/ai';

// GET /api/ai/insights - Get the latest insights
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

    // Get the latest insights
    const analysis = await prisma.aIAnalysis.findFirst({
      where: {
        userId: user.id,
        type: 'insights',
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!analysis) {
      return NextResponse.json({
        success: true,
        insights: null,
        message: 'Aucun conseil trouvé. Cliquez sur "Générer" pour obtenir des conseils personnalisés.',
      });
    }

    const response: InsightsResponse = {
      success: true,
      insights: analysis.content as unknown as InsightsAnalysis,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching insights:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// POST /api/ai/insights - Generate new insights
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

    // Check quota
    const limitCheck = await checkAIAnalysisLimit(user.id);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: limitCheck.reason,
          upgrade: limitCheck.upgrade,
          remaining: 0,
        },
        { status: 403 }
      );
    }

    // Fetch and analyze games
    console.log(`Fetching games for insights: ${user.chesscom_username}...`);
    const { games, stats } = await analyzePlayerGames(user.chesscom_username, 100);

    if (games.length < 10) {
      return NextResponse.json(
        { success: false, error: 'Pas assez de parties pour générer des conseils (minimum 10)' },
        { status: 400 }
      );
    }

    // Build prompt and call AI
    const prompt = buildInsightsPrompt(stats, user.chesscom_username);

    console.log('Calling AI for insights...');
    const responseContent = await generateWithAI(INSIGHTS_SYSTEM_PROMPT, prompt);

    if (!responseContent) {
      throw new Error('Empty response from AI');
    }

    const insightsResult = JSON.parse(responseContent);

    // Calculate date range
    const sortedGames = [...games].sort((a, b) => a.endTime - b.endTime);
    const dateRange = {
      from: new Date(sortedGames[0].endTime * 1000).toISOString(),
      to: new Date(sortedGames[sortedGames.length - 1].endTime * 1000).toISOString(),
    };

    const insightsAnalysis: InsightsAnalysis = {
      insights: insightsResult.insights,
      generatedAt: new Date().toISOString(),
      gamesAnalyzed: games.length,
      dateRange,
    };

    // Save to database
    await prisma.aIAnalysis.create({
      data: {
        userId: user.id,
        type: 'insights',
        content: insightsAnalysis as unknown as Prisma.InputJsonValue,
        metadata: {
          gamesAnalyzed: games.length,
          dateRange,
        } as unknown as Prisma.InputJsonValue,
      },
    });

    // Increment usage
    await incrementAIAnalysisUsage(user.id);

    const response: InsightsResponse = {
      success: true,
      insights: insightsAnalysis,
      remaining: limitCheck.limit != null ? limitCheck.limit - (limitCheck.current || 0) - 1 : null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error generating insights:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la génération des conseils' },
      { status: 500 }
    );
  }
}
