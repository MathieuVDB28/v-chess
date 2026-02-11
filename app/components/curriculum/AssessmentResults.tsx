'use client';

import { Check, Xmark, Trophy, Archery, LightBulb, Refresh } from 'iconoir-react';
import SkillRadarChart from './SkillRadarChart';
import { AssessmentResult } from '@/types/curriculum';

interface AssessmentResultsProps {
  result: AssessmentResult;
  onStartCurriculum: () => void;
  onRetakeAssessment: () => void;
}

export default function AssessmentResults({
  result,
  onStartCurriculum,
  onRetakeAssessment,
}: AssessmentResultsProps) {
  const { scores, skillProfile, estimatedElo, totalQuestions, correctAnswers, avgTimePerQuestion } = result;
  const percentage = Math.round((correctAnswers / totalQuestions) * 100);

  return (
    <div className="space-y-6">
      {/* Header with ELO */}
      <div className="bg-gradient-to-br from-cyan-500/20 via-card/50 to-card/50 border border-cyan-500/20 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Résultats de l&apos;Évaluation</h2>
            <p className="text-foreground/60">
              Votre niveau estimé basé sur {totalQuestions} positions
            </p>
          </div>
          <div className="text-center sm:text-right">
            <div className="text-4xl font-bold text-cyan-400">
              {estimatedElo}
            </div>
            <div className="text-sm text-foreground/60">ELO estimé</div>
          </div>
        </div>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-card/50 border border-cyan-500/10 rounded-xl p-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Check className="w-5 h-5 text-green-400" />
            <span className="text-2xl font-bold text-green-400">{correctAnswers}</span>
          </div>
          <div className="text-sm text-foreground/60">Réponses correctes</div>
        </div>
        <div className="bg-card/50 border border-cyan-500/10 rounded-xl p-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Xmark className="w-5 h-5 text-red-400" />
            <span className="text-2xl font-bold text-red-400">{totalQuestions - correctAnswers}</span>
          </div>
          <div className="text-sm text-foreground/60">Réponses incorrectes</div>
        </div>
        <div className="bg-card/50 border border-cyan-500/10 rounded-xl p-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <span className="text-2xl font-bold text-yellow-400">{percentage}%</span>
          </div>
          <div className="text-sm text-foreground/60">Taux de réussite</div>
        </div>
        <div className="bg-card/50 border border-cyan-500/10 rounded-xl p-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Archery className="w-5 h-5 text-blue-400" />
            <span className="text-2xl font-bold text-blue-400">{Math.round(avgTimePerQuestion)}s</span>
          </div>
          <div className="text-sm text-foreground/60">Temps moyen/question</div>
        </div>
      </div>

      {/* Radar Chart */}
      <div className="bg-card/50 border border-cyan-500/10 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Profil de Compétences</h3>
        <SkillRadarChart scores={scores} />
      </div>

      {/* Strengths and Weaknesses */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="bg-card/50 border border-green-500/20 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Check className="w-5 h-5 text-green-400" />
            Points Forts
          </h3>
          <ul className="space-y-2">
            {skillProfile.strengths.map((strength, index) => (
              <li key={index} className="flex items-center gap-2 text-foreground/80">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                {strength}
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="bg-card/50 border border-red-500/20 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Archery className="w-5 h-5 text-red-400" />
            Axes d&apos;Amélioration
          </h3>
          <ul className="space-y-2">
            {skillProfile.weaknesses.map((weakness, index) => (
              <li key={index} className="flex items-center gap-2 text-foreground/80">
                <div className="w-2 h-2 rounded-full bg-red-400" />
                {weakness}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-card/50 border border-cyan-500/10 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <LightBulb className="w-5 h-5 text-yellow-400" />
          Recommandations
        </h3>
        <ul className="space-y-3">
          {skillProfile.recommendations.map((rec, index) => (
            <li key={index} className="flex items-start gap-3 text-foreground/80">
              <span className="text-cyan-400 font-bold">{index + 1}.</span>
              {rec}
            </li>
          ))}
        </ul>
      </div>

      {/* ELO Range */}
      <div className="bg-card/50 border border-cyan-500/10 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Estimation de Niveau</h3>
        <div className="flex items-center justify-center gap-4">
          <span className="text-foreground/60">{skillProfile.estimatedEloRange.min}</span>
          <div className="flex-1 h-3 bg-background/50 rounded-full overflow-hidden max-w-md">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-green-500 rounded-full"
              style={{
                width: `${((estimatedElo - skillProfile.estimatedEloRange.min) /
                  (skillProfile.estimatedEloRange.max - skillProfile.estimatedEloRange.min)) *
                  100}%`,
              }}
            />
          </div>
          <span className="text-foreground/60">{skillProfile.estimatedEloRange.max}</span>
        </div>
        <p className="text-center text-foreground/60 text-sm mt-2">
          Votre niveau se situe entre {skillProfile.estimatedEloRange.min} et{' '}
          {skillProfile.estimatedEloRange.max} ELO
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={onStartCurriculum}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl
                   bg-cyan-500 hover:bg-cyan-600 text-white font-medium
                   transition-all"
        >
          <Archery className="w-5 h-5" />
          Démarrer mon Curriculum
        </button>
        <button
          onClick={onRetakeAssessment}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl
                   bg-foreground/10 hover:bg-foreground/20 text-foreground
                   transition-all"
        >
          <Refresh className="w-5 h-5" />
          Refaire l&apos;évaluation
        </button>
      </div>
    </div>
  );
}
