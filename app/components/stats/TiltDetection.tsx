import { Panel } from '@/app/components/ui';
import { formatDate } from '@/lib/chess/games';
import type { TiltData } from '@/types/stats';

export default function TiltDetection({ data }: { data: TiltData }) {
  const level = data.tiltScore < 30 ? 'faible' : data.tiltScore < 60 ? 'modéré' : 'élevé';
  const count = data.episodes.length;

  return (
    <Panel title="Détection du tilt">
      <div className="flex items-end gap-2.5">
        <span className="figure text-[56px]">{data.tiltScore}</span>
        <span className="text-muted-foreground">sur 100, tilt {level}</span>
      </div>
      <p className="hint">
        3 défaites ou plus à la suite, à moins de 30 minutes d&apos;écart. {count} épisode{count > 1 ? 's' : ''} sur la période.
      </p>
      {count > 0 && (
        <ul className="divided">
          {data.episodes.slice(-4).reverse().map((episode) => (
            <li key={episode.startDate} className="flex flex-wrap justify-between gap-2 py-2.5">
              <span>{formatDate(episode.startDate, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              <span>{episode.lossCount} défaites, <b className="text-destructive">−{episode.ratingLost}</b></span>
            </li>
          ))}
        </ul>
      )}
      {data.tiltScore > 30 && <p><b>Conseil :</b> fais une pause après 2 défaites de suite.</p>}
    </Panel>
  );
}
