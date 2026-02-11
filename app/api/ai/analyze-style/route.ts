import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { checkAIAnalysisLimit, incrementAIAnalysisUsage } from '@/lib/subscription/checkLimits';
import { generateWithAI } from '@/lib/groq';
import { analyzePlayerGames } from '@/lib/ai/gameAnalyzer';
import { STYLE_ANALYSIS_SYSTEM_PROMPT, buildStyleAnalysisPrompt } from '@/lib/ai/prompts';
import { StyleAnalysis, AnalyzeStyleResponse } from '@/types/ai';

// GET /api/ai/analyze-style - Get the latest style analysis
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

    // Get the latest style analysis
    const analysis = await prisma.aIAnalysis.findFirst({
      where: {
        userId: user.id,
        type: 'style',
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!analysis) {
      return NextResponse.json({
        success: true,
        analysis: null,
        message: 'Aucune analyse de style trouvée. Cliquez sur "Analyser" pour générer votre première analyse.',
      });
    }

    const response: AnalyzeStyleResponse = {
      success: true,
      analysis: analysis.content as unknown as StyleAnalysis,
      metadata: analysis.metadata as unknown as {
        gamesAnalyzed: number;
        dateRange: { from: string; to: string };
        generatedAt: string;
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching style analysis:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// POST /api/ai/analyze-style - Generate a new style analysis
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    console.log('Session debug:', JSON.stringify(session, null, 2));

    if (!session?.user?.email) {
      console.log('No session or email found');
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
    console.log(`Fetching games for ${user.chesscom_username}...`);
    const { games, stats } = await analyzePlayerGames(user.chesscom_username, 100);

    if (games.length < 10) {
      return NextResponse.json(
        { success: false, error: 'Pas assez de parties pour une analyse (minimum 10)' },
        { status: 400 }
      );
    }

    // Build prompt and call AI
    const prompt = buildStyleAnalysisPrompt(stats, user.chesscom_username);

    console.log('Calling AI for style analysis...');
    const responseContent = await generateWithAI(STYLE_ANALYSIS_SYSTEM_PROMPT, prompt);

    if (!responseContent) {
      throw new Error('Empty response from AI');
    }

    const analysisResult: StyleAnalysis = JSON.parse(responseContent);

    // Calculate date range
    const sortedGames = [...games].sort((a, b) => a.endTime - b.endTime);
    const dateRange = {
      from: new Date(sortedGames[0].endTime * 1000).toISOString(),
      to: new Date(sortedGames[sortedGames.length - 1].endTime * 1000).toISOString(),
    };

    const metadata = {
      gamesAnalyzed: games.length,
      dateRange,
      generatedAt: new Date().toISOString(),
    };

    // Save to database
    await prisma.aIAnalysis.create({
      data: {
        userId: user.id,
        type: 'style',
        content: analysisResult as unknown as Prisma.InputJsonValue,
        metadata: metadata as unknown as Prisma.InputJsonValue,
      },
    });

    // Increment usage
    await incrementAIAnalysisUsage(user.id);

    const response: AnalyzeStyleResponse = {
      success: true,
      analysis: analysisResult,
      metadata,
      remaining: limitCheck.limit != null ? limitCheck.limit - (limitCheck.current || 0) - 1 : null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error generating style analysis:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la génération de l\'analyse' },
      { status: 500 }
    );
  }
}
