import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { checkAIAnalysisLimit, incrementAIAnalysisUsage } from '@/lib/subscription/checkLimits';
import { generateWithAI } from '@/lib/groq';
import { analyzePlayerGames } from '@/lib/ai/gameAnalyzer';
import { TRAINING_PLAN_SYSTEM_PROMPT, buildTrainingPlanPrompt } from '@/lib/ai/prompts';
import { TrainingPlan, TrainingPlanResponse } from '@/types/ai';

// GET /api/ai/training-plan - Get the latest training plan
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

    // Get the latest training plan
    const analysis = await prisma.aIAnalysis.findFirst({
      where: {
        userId: user.id,
        type: 'training_plan',
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!analysis) {
      return NextResponse.json({
        success: true,
        plan: null,
        message: 'Aucun plan d\'entraînement trouvé. Cliquez sur "Générer" pour créer votre plan personnalisé.',
      });
    }

    const response: TrainingPlanResponse = {
      success: true,
      plan: analysis.content as unknown as TrainingPlan,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching training plan:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// POST /api/ai/training-plan - Generate a new training plan
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        usageQuota: true,
        goals: {
          where: { status: 'active' },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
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
    console.log(`Fetching games for training plan: ${user.chesscom_username}...`);
    const { games, stats } = await analyzePlayerGames(user.chesscom_username, 50);

    // Get active goal or use default target
    const activeGoal = user.goals[0];
    const currentRating = stats.ratingTrend.end || 1200;
    const targetRating = activeGoal?.targetRating || currentRating + 100;

    // Get weaknesses from previous style analysis if available
    const styleAnalysis = await prisma.aIAnalysis.findFirst({
      where: {
        userId: user.id,
        type: 'style',
      },
      orderBy: { createdAt: 'desc' },
    });

    let weaknesses: string[] = [];
    if (styleAnalysis?.content) {
      const styleContent = styleAnalysis.content as unknown as { weaknesses?: string[] };
      weaknesses = styleContent.weaknesses || [];
    }

    // If no weaknesses from analysis, derive from stats
    if (weaknesses.length === 0) {
      if (stats.asWhite.winrate < stats.asBlack.winrate - 5) {
        weaknesses.push('Playing as White');
      }
      if (stats.asBlack.winrate < stats.asWhite.winrate - 5) {
        weaknesses.push('Playing as Black');
      }
      const timeoutLosses = stats.resultReasons.find(r => r.reason === 'timeout');
      if (timeoutLosses && timeoutLosses.percentage > 10) {
        weaknesses.push('Time management');
      }
      if (stats.shortGames > stats.totalGames * 0.3) {
        weaknesses.push('Opening preparation');
      }
      if (weaknesses.length === 0) {
        weaknesses = ['General improvement', 'Tactical awareness', 'Endgame technique'];
      }
    }

    // Build prompt and call AI
    const prompt = buildTrainingPlanPrompt(
      stats,
      user.chesscom_username,
      currentRating,
      targetRating,
      weaknesses
    );

    console.log('Calling AI for training plan...');
    const responseContent = await generateWithAI(TRAINING_PLAN_SYSTEM_PROMPT, prompt);

    if (!responseContent) {
      throw new Error('Empty response from AI');
    }

    const planResult = JSON.parse(responseContent);

    // Get Monday of current week
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - now.getDay() + 1);
    monday.setHours(0, 0, 0, 0);

    const trainingPlan: TrainingPlan = {
      id: crypto.randomUUID(),
      weekOf: monday.toISOString(),
      goal: planResult.goal,
      currentRating,
      targetRating,
      focusAreas: planResult.focusAreas,
      days: planResult.days.map((day: TrainingPlan['days'][0]) => ({
        ...day,
        completed: false,
      })),
      tips: planResult.tips,
      generatedAt: new Date().toISOString(),
    };

    // Save to database
    await prisma.aIAnalysis.create({
      data: {
        userId: user.id,
        type: 'training_plan',
        content: trainingPlan as unknown as Prisma.InputJsonValue,
        metadata: {
          currentRating,
          targetRating,
          weaknesses,
          goalId: activeGoal?.id,
        } as unknown as Prisma.InputJsonValue,
      },
    });

    // Increment usage
    await incrementAIAnalysisUsage(user.id);

    const response: TrainingPlanResponse = {
      success: true,
      plan: trainingPlan,
      remaining: limitCheck.limit != null ? limitCheck.limit - (limitCheck.current || 0) - 1 : null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error generating training plan:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la génération du plan d\'entraînement' },
      { status: 500 }
    );
  }
}

// PATCH /api/ai/training-plan - Update training day completion status
export async function PATCH(req: NextRequest) {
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
    const { dayIndex, completed } = body;

    if (typeof dayIndex !== 'number' || typeof completed !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'Paramètres invalides' },
        { status: 400 }
      );
    }

    // Get the latest training plan
    const analysis = await prisma.aIAnalysis.findFirst({
      where: {
        userId: user.id,
        type: 'training_plan',
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!analysis) {
      return NextResponse.json(
        { success: false, error: 'Aucun plan d\'entraînement trouvé' },
        { status: 404 }
      );
    }

    const plan = analysis.content as unknown as TrainingPlan;

    if (dayIndex < 0 || dayIndex >= plan.days.length) {
      return NextResponse.json(
        { success: false, error: 'Index de jour invalide' },
        { status: 400 }
      );
    }

    // Update the completion status
    plan.days[dayIndex].completed = completed;

    // Save updated plan
    await prisma.aIAnalysis.update({
      where: { id: analysis.id },
      data: { content: plan as unknown as Prisma.InputJsonValue },
    });

    return NextResponse.json({
      success: true,
      plan,
    });
  } catch (error) {
    console.error('Error updating training plan:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la mise à jour du plan' },
      { status: 500 }
    );
  }
}
