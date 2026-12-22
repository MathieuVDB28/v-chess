import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { generateMonthlyReportData } from '@/lib/analytics/monthlyReportGenerator';
import { generateWithAI } from '@/lib/groq';
import { buildReportPrompt } from '@/lib/ai/reportPrompts';
import { FEATURES } from '@/lib/features';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = req.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!FEATURES.monthlyReports) {
      return NextResponse.json({ skipped: true, reason: 'monthlyReports disabled' });
    }

    console.log('Starting monthly reports cron job...');

    // Calculate previous month
    const now = new Date();
    const prevMonth = now.getMonth() === 0 ? 12 : now.getMonth(); // 1-indexed
    const prevYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();

    // Get all users with chess.com usernames
    const users = await prisma.user.findMany({
      where: {
        chesscom_username: { not: '' },
      },
      select: {
        id: true,
        chesscom_username: true,
        pushSubscriptions: { select: { id: true } },
      },
    });

    console.log(`Found ${users.length} users for monthly reports`);

    let generated = 0;
    let errors = 0;

    for (const user of users) {
      try {
        // Check if report already exists
        const existing = await prisma.monthlyReport.findUnique({
          where: {
            userId_month_year: {
              userId: user.id,
              month: prevMonth,
              year: prevYear,
            },
          },
        });

        if (existing) continue;

        // Generate report data
        const reportData = await generateMonthlyReportData(
          user.chesscom_username,
          prevMonth,
          prevYear
        );

        // Skip if no games
        if (reportData.totalGames === 0) continue;

        // Generate AI insights
        let aiSummary = null;
        try {
          const { systemPrompt, userPrompt } = buildReportPrompt(reportData, user.chesscom_username);
          const aiResponse = await generateWithAI(systemPrompt, userPrompt);
          aiSummary = JSON.parse(aiResponse);
        } catch (aiError) {
          console.error(`AI insights failed for ${user.chesscom_username}:`, aiError);
        }

        // Save report
        await prisma.monthlyReport.create({
          data: {
            userId: user.id,
            month: prevMonth,
            year: prevYear,
            data: reportData as any,
            aiSummary: aiSummary as any,
            status: 'completed',
          },
        });

        // Send push notification if user has subscriptions
        if (user.pushSubscriptions.length > 0) {
          try {
            const webpush = await import('web-push');
            webpush.setVapidDetails(
              'mailto:noreply@v-chess.app',
              process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '',
              process.env.VAPID_PRIVATE_KEY || ''
            );

            const subscriptions = await prisma.pushSubscription.findMany({
              where: { userId: user.id },
            });

            const monthNames = [
              '', 'Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin',
              'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre',
            ];

            const payload = JSON.stringify({
              title: 'Rapport mensuel pret !',
              body: `Votre rapport de ${monthNames[prevMonth]} ${prevYear} est disponible. ${reportData.totalGames} parties analysees.`,
              icon: '/icons/icon-192x192.png',
              tag: 'monthly-report',
              data: {
                url: `/chesscom/user/${user.chesscom_username}/stats`,
              },
            });

            for (const sub of subscriptions) {
              try {
                const keys = sub.keys as { p256dh: string; auth: string };
                await webpush.sendNotification(
                  {
                    endpoint: sub.endpoint,
                    keys: {
                      p256dh: keys.p256dh,
                      auth: keys.auth,
                    },
                  },
                  payload
                );
              } catch {
                // Subscription may be expired
              }
            }
          } catch {
            // Push notification sending failed, non-critical
          }
        }

        generated++;
      } catch (error) {
        console.error(`Error generating report for ${user.chesscom_username}:`, error);
        errors++;
      }
    }

    console.log(`Monthly reports: ${generated} generated, ${errors} errors`);

    return NextResponse.json({
      success: true,
      reportsGenerated: generated,
      errors,
      month: prevMonth,
      year: prevYear,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error in monthly reports cron:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
