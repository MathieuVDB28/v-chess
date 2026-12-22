import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

// POST /api/account/password - Change le mot de passe
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return fail('Non authentifié', 401);

  const { current, next } = await req.json().catch(() => ({}));
  if (typeof current !== 'string' || typeof next !== 'string') return fail('Tous les champs sont requis', 400);
  if (next.length < 8) return fail('Le nouveau mot de passe doit contenir au moins 8 caractères', 400);

  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { password: true } });
  if (!user?.password || !(await bcrypt.compare(current, user.password))) {
    return fail('Le mot de passe actuel est incorrect', 400);
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { password: await bcrypt.hash(next, 10) },
  });
  return NextResponse.json({ ok: true });
}
