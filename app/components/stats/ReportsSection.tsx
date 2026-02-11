'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Download, Calendar } from 'iconoir-react';
import { pdf } from '@react-pdf/renderer';
import dayjs from 'dayjs';
import MonthlyReportPDF from './MonthlyReportPDF';
import type { MonthlyReportData, AIReportInsights } from '@/types/stats';

const MONTH_NAMES = [
  '', 'Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre',
];

interface Report {
  id: string;
  month: number;
  year: number;
  status: string;
  createdAt: string;
}

interface ReportsSectionProps {
  username: string;
}

export default function ReportsSection({ username }: ReportsSectionProps) {
  const { data: session } = useSession();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Month picker state
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth()); // 0-indexed for the picker
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/reports/monthly');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setReports(data.reports || []);
    } catch {
      setError('Impossible de charger les rapports');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      fetchReports();
    }
  }, [session, fetchReports]);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/reports/monthly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: selectedMonth + 1, year: selectedYear }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erreur lors de la generation');
        return;
      }

      await fetchReports();
    } catch {
      setError('Erreur lors de la generation du rapport');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async (reportId: string) => {
    setDownloading(reportId);
    try {
      const res = await fetch(`/api/reports/monthly/${reportId}`);
      if (!res.ok) throw new Error('Failed to fetch report');
      const { report } = await res.json();

      const reportData = report.data as MonthlyReportData;
      const aiInsights = report.aiSummary as AIReportInsights | null;

      const blob = await pdf(
        <MonthlyReportPDF data={reportData} aiInsights={aiInsights} username={username} />
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `v-chess_rapport_${MONTH_NAMES[report.month]}_${report.year}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Erreur lors du telechargement');
    } finally {
      setDownloading(null);
    }
  };

  if (!session?.user?.id) {
    return (
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-8 text-center">
        <p className="text-foreground/60">Connectez-vous pour acceder aux rapports mensuels.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Generate Report */}
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-foreground mb-4">Generer un Rapport</h2>
        <p className="text-sm text-foreground/60 mb-6">
          Generez un rapport PDF mensuel avec resume de vos performances, analyse IA et recommandations.
        </p>

        <div className="flex flex-wrap items-end gap-4">
          {/* Month Picker */}
          <div>
            <label className="text-sm text-foreground/60 mb-2 block">Mois</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="bg-background/50 border border-primary/20 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-primary"
            >
              {MONTH_NAMES.slice(1).map((name, i) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* Year Picker */}
          <div>
            <label className="text-sm text-foreground/60 mb-2 block">Annee</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-background/50 border border-primary/20 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-primary"
            >
              {Array.from({ length: 5 }, (_, i) => now.getFullYear() - i).map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-2 px-6 py-2 bg-primary text-background rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {generating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-background"></div>
                <span>Generation en cours...</span>
              </>
            ) : (
              <>
                <Calendar className="w-4 h-4" />
                <span>Generer le rapport</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}
      </div>

      {/* Reports List */}
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-foreground mb-4">Rapports Disponibles</h2>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : reports.length === 0 ? (
          <p className="text-foreground/60 text-center py-8">
            Aucun rapport genere. Commencez par en creer un ci-dessus.
          </p>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between bg-background/30 border border-primary/10 rounded-lg p-4 hover:border-primary/30 transition-all"
              >
                <div>
                  <div className="text-foreground font-medium">
                    {MONTH_NAMES[report.month]} {report.year}
                  </div>
                  <div className="text-xs text-foreground/40">
                    Genere le {dayjs(report.createdAt).format('DD/MM/YYYY HH:mm')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      report.status === 'completed'
                        ? 'bg-green-500/20 text-green-400'
                        : report.status === 'generating'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {report.status === 'completed'
                      ? 'Pret'
                      : report.status === 'generating'
                      ? 'En cours'
                      : 'Echoue'}
                  </span>
                  {report.status === 'completed' && (
                    <button
                      onClick={() => handleDownload(report.id)}
                      disabled={downloading === report.id}
                      className="flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary hover:bg-primary/20 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {downloading === report.id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-primary"></div>
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      <span className="text-sm">PDF</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
