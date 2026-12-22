import type { HourlyWinrateData } from '@/types/stats';
import WinrateBars from './WinrateBars';

export default function WinrateByHour({ data }: { data: HourlyWinrateData[] }) {
  return (
    <WinrateBars
      title="Taux de victoire par heure"
      bestLabel="Meilleure heure"
      data={data.map(({ label, winRate, games }) => ({ label, name: label, winRate, games }))}
    />
  );
}
