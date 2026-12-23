import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '../../../lib/prisma';
import { authOptions } from '../../../pages/api/auth/[...nextauth]';
import { checkGoalLimit } from '../../../lib/subscription/checkLimits';
import { GOAL_MODES, isPlatform } from '../../../lib/chess/games';

// GET /api/goals - Récupérer tous les goals de l'utilisateur connecté
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    // Trouver l'utilisateur par email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    // Récupérer tous les goals de l'utilisateur
    const goals = await prisma.goal.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(goals);
  } catch (error) {
    console.error('Erreur lors de la récupération des goals:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des goals' },
      { status: 500 }
    );
  }
}

// POST /api/goals - Créer un nouveau goal
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    // Trouver l'utilisateur par email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    // Vérifier la limite de goals selon le plan
    const limitCheck = await checkGoalLimit(user.id);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          error: limitCheck.reason,
          upgrade: limitCheck.upgrade,
          limit: limitCheck.limit,
          current: limitCheck.current
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    // Sans plateforme : objectif créé hors ligne par une ancienne version du site
    const { platform = 'chesscom', gameMode, startRating, targetRating, targetDate } = body;

    // Validation
    if (!gameMode || !startRating || !targetRating || !targetDate) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      );
    }

    if (!isPlatform(platform)) {
      return NextResponse.json({ error: 'Plateforme invalide' }, { status: 400 });
    }

    if (!GOAL_MODES[platform].includes(gameMode)) {
      return NextResponse.json(
        { error: 'Mode de jeu invalide' },
        { status: 400 }
      );
    }

    if (targetRating <= startRating) {
      return NextResponse.json(
        { error: "L'objectif doit être supérieur au rating de départ" },
        { status: 400 }
      );
    }

    const targetDateObj = new Date(targetDate);
    if (targetDateObj <= new Date()) {
      return NextResponse.json(
        { error: 'La date cible doit être dans le futur' },
        { status: 400 }
      );
    }

    // Créer le goal
    const goal = await prisma.goal.create({
      data: {
        userId: user.id,
        platform,
        gameMode,
        startRating: parseInt(startRating),
        targetRating: parseInt(targetRating),
        targetDate: targetDateObj,
      },
    });

    return NextResponse.json(goal, { status: 201 });
  } catch (error) {
    console.error('Erreur lors de la création du goal:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la création du goal' },
      { status: 500 }
    );
  }
}
