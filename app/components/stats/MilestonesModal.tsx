import { Dialog } from '@/app/components/ui';
import { formatDate } from '@/lib/chess/games';
import type { Milestone } from '@/types/stats';

export default function MilestonesModal({ milestones, onClose }: { milestones: Milestone[]; onClose: () => void }) {
  return (
    <Dialog title="Paliers atteints" onClose={onClose}>
      <ul className="divided">
        {[...milestones]
          .sort((a, b) => b.rating - a.rating)
          .map((milestone) => (
            <li key={milestone.rating} className="flex items-center justify-between py-3">
              <span className="figure text-2xl">{milestone.rating}</span>
              <span className="text-muted-foreground">
                {formatDate(milestone.date, { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </li>
          ))}
      </ul>
    </Dialog>
  );
}
