import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

// GET /api/account - Profil de l'utilisateur connecté
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return fail('Non authentifié', 401);

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, chesscom_username: true, lichess_username: true },
  });
  return user ? NextResponse.json(user) : fail('Utilisateur non trouvé', 404);
}

// PATCH /api/account - Modifie le profil
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return fail('Non authentifié', 401);

  const body = await req.json().catch(() => ({}));
  const email = text(body.email);
  const chesscom_username = text(body.chesscom_username);
  const lichess_username = text(body.lichess_username);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Adresse email invalide', 400);
  if (!chesscom_username) return fail('Le pseudo Chess.com est obligatoire', 400);

  try {
    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: { email, chesscom_username, lichess_username },
      select: { email: true, chesscom_username: true, lichess_username: true },
    });
    return NextResponse.json(user);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return fail('Cet email est déjà utilisé', 409);
    }
    console.error('Erreur lors de la mise à jour du profil:', error);
    return fail('Erreur serveur', 500);
  }
}
