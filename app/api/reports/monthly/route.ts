import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import prisma from '@/lib/prisma';
import { checkPDFReportLimit, incrementPDFReportUsage } from '@/lib/subscription/checkLimits';
import { generateMonthlyReportData } from '@/lib/analytics/monthlyReportGenerator';
import { generateWithAI } from '@/lib/groq';
import { buildReportPrompt } from '@/lib/ai/reportPrompts';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorise' }, { status: 401 });
    }

    const reports = await prisma.monthlyReport.findMany({
      where: { userId: session.user.id },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
      select: {
        id: true,
        month: true,
        year: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json(
      { error: 'Erreur interne' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorise' }, { status: 401 });
    }

    const body = await req.json();
    const { month, year } = body;

    if (!month || !year || month < 1 || month > 12) {
      return NextResponse.json(
        { error: 'Mois et annee requis (month: 1-12, year: YYYY)' },
        { status: 400 }
      );
    }

    // Check quota
    const limitCheck = await checkPDFReportLimit(session.user.id);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { error: limitCheck.reason, upgrade: limitCheck.upgrade },
        { status: 403 }
      );
    }

    // Check if report already exists
    const existing = await prisma.monthlyReport.findUnique({
      where: {
        userId_month_year: {
          userId: session.user.id,
          month,
          year,
        },
      },
    });

    if (existing) {
      return NextResponse.json({ report: existing });
    }

    const username = session.user.chesscom_username;
    if (!username) {
      return NextResponse.json(
        { error: 'Nom d\'utilisateur Chess.com requis' },
        { status: 400 }
      );
    }

    // Generate report data
    const reportData = await generateMonthlyReportData(username, month, year);

    // Generate AI insights (optional, won't fail the report)
    let aiSummary = null;
    if (reportData.totalGames > 0) {
      try {
        const { systemPrompt, userPrompt } = buildReportPrompt(reportData, username);
        const aiResponse = await generateWithAI(systemPrompt, userPrompt);
        aiSummary = JSON.parse(aiResponse);
      } catch (aiError) {
        console.error('AI insights generation failed:', aiError);
      }
    }

    // Save report
    const report = await prisma.monthlyReport.create({
      data: {
        userId: session.user.id,
        month,
        year,
        data: reportData as any,
        aiSummary: aiSummary as any,
        status: 'completed',
      },
    });

    // Increment usage
    await incrementPDFReportUsage(session.user.id);

    return NextResponse.json({ report });
  } catch (error) {
    console.error('Error generating report:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la generation du rapport' },
      { status: 500 }
    );
  }
}
