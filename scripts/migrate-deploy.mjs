// Applique les migrations au déploiement, en laissant à la base Neon le temps de sortir de veille.
// Seule une base injoignable est réessayée : toute autre erreur arrête le déploiement tout de suite.
import { spawnSync } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';

const ATTEMPTS = 6;
const DELAY_MS = 5000;
const UNREACHABLE = /\bP100[12]\b/; // P1001 : base injoignable, P1002 : délai dépassé

for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
  const { status, stdout, stderr } = spawnSync('npx', ['prisma', 'migrate', 'deploy'], { encoding: 'utf8' });
  process.stdout.write(stdout ?? '');
  process.stderr.write(stderr ?? '');

  if (status === 0) process.exit(0);
  if (!UNREACHABLE.test(`${stdout}${stderr}`) || attempt === ATTEMPTS) process.exit(status || 1);

  console.log(`Base injoignable, nouvel essai dans ${DELAY_MS / 1000} s (${attempt}/${ATTEMPTS - 1})`);
  await wait(DELAY_MS);
}
