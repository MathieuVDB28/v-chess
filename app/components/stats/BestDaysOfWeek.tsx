import type { DayOfWeekData } from '@/types/stats';
import WinrateBars from './WinrateBars';

export default function BestDaysOfWeek({ data }: { data: DayOfWeekData[] }) {
  return (
    <WinrateBars
      title="Taux de victoire par jour"
      bestLabel="Meilleur jour"
      data={data.map(({ dayName, winRate, games }) => ({ label: dayName.slice(0, 3), name: dayName, winRate, games }))}
    />
  );
}
