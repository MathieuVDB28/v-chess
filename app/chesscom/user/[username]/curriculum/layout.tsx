import { redirect } from 'next/navigation';
import { FEATURES } from '@/lib/features';

export default function CurriculumLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: { username: string };
}) {
    if (!FEATURES.curriculum) {
        redirect(`/chesscom/user/${params.username}`);
    }

    return <>{children}</>;
}
