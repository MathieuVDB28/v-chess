/**
 * Script de migration pour les utilisateurs existants
 *
 * Ce script crée les enregistrements Subscription et UsageQuota pour
 * les utilisateurs qui n'en ont pas encore.
 *
 * Les utilisateurs existants sont placés sur le plan gratuit SANS période d'essai.
 *
 * Usage:
 * npx ts-node scripts/migrate-existing-users.ts
 *
 * Ou avec tsx:
 * npx tsx scripts/migrate-existing-users.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Démarrage de la migration des utilisateurs existants...\n');

  // Trouver tous les utilisateurs sans subscription
  const usersWithoutSubscription = await prisma.user.findMany({
    where: {
      subscription: null,
    },
    select: {
      id: true,
      email: true,
    },
  });

  console.log(`📊 ${usersWithoutSubscription.length} utilisateur(s) à migrer\n`);

  if (usersWithoutSubscription.length === 0) {
    console.log('✅ Aucun utilisateur à migrer. Tous les utilisateurs ont déjà une subscription.');
    return;
  }

  let successCount = 0;
  let errorCount = 0;

  for (const user of usersWithoutSubscription) {
    try {
      // Créer la subscription (plan gratuit, sans trial)
      await prisma.subscription.create({
        data: {
          userId: user.id,
          plan: 'free',
          status: 'active', // Pas de trial pour les utilisateurs existants
        },
      });

      // Créer le quota d'utilisation
      await prisma.usageQuota.create({
        data: {
          userId: user.id,
        },
      });

      console.log(`✅ Migré: ${user.email}`);
      successCount++;
    } catch (error) {
      console.error(`❌ Erreur pour ${user.email}:`, error);
      errorCount++;
    }
  }

  console.log('\n📊 Résumé de la migration:');
  console.log(`   ✅ Succès: ${successCount}`);
  console.log(`   ❌ Erreurs: ${errorCount}`);
  console.log('\n🏁 Migration terminée!');
}

main()
  .catch((error) => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
