'use client';

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from '@react-pdf/renderer';
import type { MonthlyReportData, AIReportInsights } from '@/types/stats';

const MONTH_NAMES = [
  '', 'Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre',
];

const styles = StyleSheet.create({
  page: {
    backgroundColor: '#1a1a2e',
    padding: 40,
    color: '#ffffff',
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 30,
    borderBottomWidth: 2,
    borderBottomColor: '#47C47E',
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#47C47E',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#ffffff80',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#47C47E',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#47C47E40',
    paddingBottom: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  label: {
    fontSize: 11,
    color: '#ffffffcc',
  },
  value: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  positiveValue: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#47C47E',
  },
  negativeValue: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#ef4444',
  },
  kpiContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  kpiBox: {
    backgroundColor: '#ffffff10',
    borderRadius: 8,
    padding: 16,
    width: '48%',
  },
  kpiLabel: {
    fontSize: 10,
    color: '#ffffff80',
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  insightText: {
    fontSize: 11,
    color: '#ffffffcc',
    lineHeight: 1.6,
    marginBottom: 8,
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 6,
    paddingLeft: 8,
  },
  bullet: {
    fontSize: 11,
    color: '#47C47E',
    marginRight: 8,
  },
  bulletText: {
    fontSize: 11,
    color: '#ffffffcc',
    flex: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 9,
    color: '#ffffff40',
    borderTopWidth: 1,
    borderTopColor: '#ffffff10',
    paddingTop: 10,
  },
});

interface MonthlyReportPDFProps {
  data: MonthlyReportData;
  aiInsights: AIReportInsights | null;
  username: string;
}

export default function MonthlyReportPDF({ data, aiInsights, username }: MonthlyReportPDFProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>V-Chess - Rapport Mensuel</Text>
          <Text style={styles.subtitle}>
            {username} - {MONTH_NAMES[data.month]} {data.year}
          </Text>
        </View>

        {/* KPIs */}
        <View style={styles.kpiContainer}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>Parties jouees</Text>
            <Text style={styles.kpiValue}>{data.totalGames}</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>Winrate global</Text>
            <Text style={styles.kpiValue}>{data.overallWinRate}%</Text>
          </View>
        </View>

        {/* Rating Summary */}
        {data.ratingSummary.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Resume des Ratings</Text>
            {data.ratingSummary.map((r) => (
              <View key={r.mode} style={styles.row}>
                <Text style={styles.label}>
                  {r.mode.charAt(0).toUpperCase() + r.mode.slice(1)}
                </Text>
                <Text style={styles.label}>
                  {r.startRating} → {r.endRating}
                </Text>
                <Text style={r.change >= 0 ? styles.positiveValue : styles.negativeValue}>
                  {r.change > 0 ? '+' : ''}{r.change}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Games Breakdown */}
        {data.gamesBreakdown.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Repartition des Parties</Text>
            {data.gamesBreakdown.map((g) => (
              <View key={g.mode} style={styles.row}>
                <Text style={styles.label}>
                  {g.mode.charAt(0).toUpperCase() + g.mode.slice(1)} ({g.total})
                </Text>
                <Text style={styles.label}>
                  {g.wins}V / {g.losses}D / {g.draws}N
                </Text>
                <Text style={styles.value}>{g.winRate}%</Text>
              </View>
            ))}
          </View>
        )}

        {/* Top Victories */}
        {data.topVictories.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Meilleures Victoires</Text>
            {data.topVictories.map((v, i) => (
              <View key={i} style={styles.row}>
                <Text style={styles.label}>#{i + 1}</Text>
                <Text style={styles.label}>vs {v.opponentName}</Text>
                <Text style={styles.positiveValue}>{v.opponentRating} ELO</Text>
              </View>
            ))}
          </View>
        )}

        {/* Top Defeats */}
        {data.topDefeats.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Defaites Notables</Text>
            {data.topDefeats.map((d, i) => (
              <View key={i} style={styles.row}>
                <Text style={styles.label}>#{i + 1}</Text>
                <Text style={styles.label}>vs {d.opponentName}</Text>
                <Text style={styles.negativeValue}>{d.opponentRating} ELO</Text>
              </View>
            ))}
          </View>
        )}

        {/* AI Insights */}
        {aiInsights && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Analyse IA</Text>
            <Text style={styles.insightText}>{aiInsights.summary}</Text>

            {aiInsights.strengths.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <Text style={[styles.label, { marginBottom: 4, fontWeight: 'bold' }]}>
                  Points forts :
                </Text>
                {aiInsights.strengths.map((s, i) => (
                  <View key={i} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>+</Text>
                    <Text style={styles.bulletText}>{s}</Text>
                  </View>
                ))}
              </View>
            )}

            {aiInsights.areasToImprove.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <Text style={[styles.label, { marginBottom: 4, fontWeight: 'bold' }]}>
                  Axes d&apos;amelioration :
                </Text>
                {aiInsights.areasToImprove.map((a, i) => (
                  <View key={i} style={styles.bulletPoint}>
                    <Text style={[styles.bullet, { color: '#f59e0b' }]}>!</Text>
                    <Text style={styles.bulletText}>{a}</Text>
                  </View>
                ))}
              </View>
            )}

            {aiInsights.suggestedGoals.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <Text style={[styles.label, { marginBottom: 4, fontWeight: 'bold' }]}>
                  Objectifs suggeres :
                </Text>
                {aiInsights.suggestedGoals.map((g, i) => (
                  <View key={i} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>→</Text>
                    <Text style={styles.bulletText}>{g}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          Genere par V-Chess - {new Date().toLocaleDateString('fr-FR')}
        </Text>
      </Page>
    </Document>
  );
}
