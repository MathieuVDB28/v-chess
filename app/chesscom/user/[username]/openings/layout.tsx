import { redirect } from 'next/navigation';
import { FEATURES } from '@/lib/features';

export default function OpeningsLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: { username: string };
}) {
    if (!FEATURES.openings) {
        redirect(`/chesscom/user/${params.username}`);
    }

    return <>{children}</>;
}
