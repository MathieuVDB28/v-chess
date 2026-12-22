import { Rook } from '@/app/components/ui/Logo';

export default function OfflinePage() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <div className="grid max-w-[480px] gap-[18px]">
        <Rook className="h-16 w-16 rounded-2xl bg-[#00915e] text-white" />
        <h1 className="title">Tu es hors ligne</h1>
        <p className="text-muted-foreground">Pas de souci, tu peux continuer à :</p>
        <ul className="grid list-disc gap-2 pl-5">
          <li>consulter les stats et les parties déjà chargées</li>
          <li>créer et modifier des objectifs</li>
        </ul>
        <p>Tout se synchronisera au retour de la connexion.</p>
      </div>
    </main>
  );
}
