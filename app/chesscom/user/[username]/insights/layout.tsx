import { redirect } from 'next/navigation';
import { FEATURES } from '@/lib/features';

export default function InsightsLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: { username: string };
}) {
    if (!FEATURES.aiCoach) {
        redirect(`/chesscom/user/${params.username}`);
    }

    return <>{children}</>;
}
