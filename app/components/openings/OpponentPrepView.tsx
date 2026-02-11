'use client';

import { useState } from 'react';
import { OpponentPrepAnalysis } from '@/types/openings';
import WinrateBar from './WinrateBar';
import MoveSequence from './MoveSequence';
import { Search, WarningTriangle, Check, Sparks, Refresh } from 'iconoir-react';

interface OpponentPrepViewProps {
  initialPrep: OpponentPrepAnalysis | null;
  onGenerate: (opponentUsername: string) => Promise<void>;
  generating: boolean;
  error: string | null;
  isPro: boolean;
}

export default function OpponentPrepView({
  initialPrep,
  onGenerate,
  generating,
  error,
  isPro,
}: OpponentPrepViewProps) {
  const [opponentInput, setOpponentInput] = useState('');
  const prep = initialPrep;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (opponentInput.trim()) {
      onGenerate(opponentInput.trim());
    }
  };

  if (!isPro) {
    return (
      <div className="bg-card/50 backdrop-blur-sm border border-foreground/10 rounded-xl p-12 text-center">
        <Sparks className="w-16 h-16 text-foreground/20 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Fonctionnalité PRO</h3>
        <p className="text-foreground/60">
          La préparation contre un adversaire est réservée aux abonnés PRO et ULTIMATE.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search form */}
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/30" />
          <input
            type="text"
            value={opponentInput}
            onChange={e => setOpponentInput(e.target.value)}
            placeholder="Nom d'utilisateur Chess.com de l'adversaire..."
            className="w-full pl-10 pr-4 py-3 bg-card/50 border border-foreground/10 rounded-xl
                       text-foreground placeholder:text-foreground/30 focus:outline-none
                       focus:border-emerald-500/30 transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={generating || !opponentInput.trim()}
          className="px-6 py-3 bg-emerald-500/20 text-emerald-400 rounded-xl
                     hover:bg-emerald-500/30 border border-emerald-500/30 transition-all
                     disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Refresh className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'Analyse...' : 'Analyser'}
        </button>
      </form>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3">
          <WarningTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <span className="text-red-400 text-sm">{error}</span>
        </div>
      )}

      {prep && (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-card/50 backdrop-blur-sm border border-emerald-500/10 rounded-xl p-4">
            <h3 className="text-lg font-semibold mb-1">
              Préparation vs <span className="text-emerald-400">{prep.opponentName}</span>
            </h3>
            <p className="text-sm text-foreground/50">{prep.gamesAnalyzed} parties analysées</p>
          </div>

          {/* Opponent's repertoire */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* As White */}
            <div className="bg-card/50 backdrop-blur-sm border border-foreground/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-4 h-4 rounded-full bg-white" />
                <h4 className="font-semibold text-sm">Joue avec les Blancs</h4>
              </div>
              {prep.repertoire.asWhite.length > 0 ? (
                <div className="space-y-3">
                  {prep.repertoire.asWhite.slice(0, 5).map((entry, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {entry.eco && (
                            <span className="text-xs font-mono text-emerald-400">{entry.eco}</span>
                          )}
                          <span className="text-sm truncate">{entry.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-foreground/50">
                          <span>{entry.games} parties</span>
                          <span>({entry.frequency.toFixed(0)}%)</span>
                        </div>
                      </div>
                      <span className={`text-sm font-medium ${
                        entry.winrate >= 55 ? 'text-green-400' :
                        entry.winrate <= 45 ? 'text-red-400' :
                        'text-foreground/60'
                      }`}>
                        {entry.winrate.toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-foreground/50">Aucune donnée</p>
              )}
            </div>

            {/* As Black */}
            <div className="bg-card/50 backdrop-blur-sm border border-foreground/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-4 h-4 rounded-full bg-gray-800 border border-foreground/20" />
                <h4 className="font-semibold text-sm">Joue avec les Noirs</h4>
              </div>
              {prep.repertoire.asBlack.length > 0 ? (
                <div className="space-y-3">
                  {prep.repertoire.asBlack.slice(0, 5).map((entry, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {entry.eco && (
                            <span className="text-xs font-mono text-emerald-400">{entry.eco}</span>
                          )}
                          <span className="text-sm truncate">{entry.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-foreground/50">
                          <span>{entry.games} parties</span>
                          <span>({entry.frequency.toFixed(0)}%)</span>
                        </div>
                      </div>
                      <span className={`text-sm font-medium ${
                        entry.winrate >= 55 ? 'text-green-400' :
                        entry.winrate <= 45 ? 'text-red-400' :
                        'text-foreground/60'
                      }`}>
                        {entry.winrate.toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-foreground/50">Aucune donnée</p>
              )}
            </div>
          </div>

          {/* Weaknesses */}
          {prep.weaknesses.length > 0 && (
            <div className="bg-card/50 backdrop-blur-sm border border-orange-500/10 rounded-xl p-4">
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <WarningTriangle className="w-4 h-4 text-orange-400" />
                Points faibles de l&apos;adversaire
              </h4>
              <ul className="space-y-2">
                {prep.weaknesses.map((w, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground/70">
                    <span className="text-orange-400 mt-0.5">•</span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Surprise Lines */}
          {prep.surpriseLines.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <Sparks className="w-4 h-4 text-emerald-400" />
                Lignes surprises
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {prep.surpriseLines.map((line, i) => (
                  <div key={i} className="bg-card/50 backdrop-blur-sm border border-emerald-500/10 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      {line.eco && (
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs font-mono rounded">
                          {line.eco}
                        </span>
                      )}
                      <span className="text-sm font-medium">{line.name}</span>
                    </div>
                    <div className="bg-background/50 rounded-lg p-2 mb-2">
                      <MoveSequence moves={line.moves} maxMoves={14} />
                    </div>
                    <p className="text-xs text-foreground/60 mb-1">{line.reason}</p>
                    <p className="text-xs text-emerald-400">{line.expectedAdvantage}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {prep.recommendations.length > 0 && (
            <div className="bg-card/50 backdrop-blur-sm border border-foreground/10 rounded-xl p-4">
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                Recommandations
              </h4>
              <ul className="space-y-2">
                {prep.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground/70">
                    <Check className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!prep && !generating && !error && (
        <div className="bg-card/50 backdrop-blur-sm border border-foreground/10 rounded-xl p-12 text-center">
          <Search className="w-16 h-16 text-foreground/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Préparez-vous contre un adversaire</h3>
          <p className="text-foreground/60">
            Entrez le nom d&apos;utilisateur Chess.com de votre adversaire pour analyser son répertoire.
          </p>
        </div>
      )}
    </div>
  );
}
