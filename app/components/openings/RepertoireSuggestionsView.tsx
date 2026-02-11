'use client';

import { RepertoireSuggestionsAnalysis } from '@/types/openings';
import { WarningTriangle, Check, OpenNewWindow } from 'iconoir-react';

interface RepertoireSuggestionsViewProps {
  analysis: RepertoireSuggestionsAnalysis;
}

export default function RepertoireSuggestionsView({ analysis }: RepertoireSuggestionsViewProps) {
  const severityColors: Record<string, string> = {
    high: 'border-red-500/20 bg-red-500/5',
    medium: 'border-orange-500/20 bg-orange-500/5',
    low: 'border-yellow-500/20 bg-yellow-500/5',
  };

  const severityLabels: Record<string, string> = {
    high: 'Critique',
    medium: 'Modéré',
    low: 'Mineur',
  };

  const suitabilityColors: Record<string, string> = {
    high: 'bg-green-500/20 text-green-400',
    medium: 'bg-yellow-500/20 text-yellow-400',
    low: 'bg-foreground/10 text-foreground/50',
  };

  return (
    <div className="space-y-8">
      {/* Weaknesses */}
      {analysis.weaknesses.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <WarningTriangle className="w-5 h-5 text-orange-400" />
            Faiblesses identifiées
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {analysis.weaknesses.map((weakness, i) => (
              <div
                key={i}
                className={`border rounded-xl p-4 ${severityColors[weakness.severity]}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-sm">{weakness.area}</h4>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    weakness.severity === 'high' ? 'bg-red-500/20 text-red-400' :
                    weakness.severity === 'medium' ? 'bg-orange-500/20 text-orange-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {severityLabels[weakness.severity]}
                  </span>
                </div>
                <p className="text-sm text-foreground/70">{weakness.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {analysis.suggestions.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Check className="w-5 h-5 text-emerald-400" />
            Ouvertures suggérées
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.suggestions.map((suggestion, i) => (
              <div
                key={i}
                className="bg-card/50 backdrop-blur-sm border border-emerald-500/10 rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs font-mono rounded">
                    {suggestion.eco}
                  </span>
                  <h4 className="font-semibold text-sm">{suggestion.name}</h4>
                  <span className={`text-xs px-2 py-0.5 rounded ml-auto ${suitabilityColors[suggestion.suitability]}`}>
                    {suggestion.suitability === 'high' ? 'Très adapté' :
                     suggestion.suitability === 'medium' ? 'Adapté' : 'Possible'}
                  </span>
                </div>

                <p className="text-sm text-foreground/70 mb-3">{suggestion.reason}</p>

                {suggestion.keyMoves && (
                  <div className="bg-background/50 rounded-lg p-2 mb-3">
                    <span className="font-mono text-xs text-foreground/80">{suggestion.keyMoves}</span>
                  </div>
                )}

                {suggestion.resources.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {suggestion.resources.map((resource, j) => (
                      <a
                        key={j}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                      >
                        <OpenNewWindow className="w-3 h-3" />
                        {resource.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* General Advice */}
      {analysis.generalAdvice.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Conseils généraux</h3>
          <ul className="space-y-2">
            {analysis.generalAdvice.map((advice, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                <Check className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                {advice}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
