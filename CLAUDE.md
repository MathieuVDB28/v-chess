# CLAUDE.md - V-Chess Project Context

## Overview

**V-Chess** est une Progressive Web App (PWA) de suivi de progression pour joueurs d'échecs. Contrairement à Chess.com et Lichess qui se concentrent sur le jeu, V-Chess se concentre sur **l'amélioration et le suivi des objectifs**.

**URL Production** : À définir
**Repo** : Local (pas de remote configuré actuellement)

---

## Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **React 18** avec TypeScript
- **Tailwind CSS** pour le styling
- **Material-UI (MUI)** pour les date pickers
- **Recharts** pour les graphiques et visualisations
- **Iconoir React** pour les icônes
- **Day.js** pour la manipulation de dates

### Backend
- **Next.js API Routes** (App Router format : `app/api/*/route.ts`)
- **PostgreSQL** base de données
- **Prisma ORM** pour la gestion BDD
- **NextAuth.js** pour l'authentification (credentials-based)
- **bcryptjs** pour le hashing des mots de passe

### PWA & Offline
- **next-pwa** pour le service worker
- **IndexedDB** (via `idb`) pour le stockage local
- **Workbox** pour background sync et caching
- Push notifications avec VAPID keys

### Monitoring
- **Vercel Analytics** intégré

---

## Project Structure

```
v-chess/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── auth/                 # NextAuth endpoints
│   │   ├── chess-com/            # Proxy Chess.com API
│   │   ├── cron/                 # Cron jobs (notifications)
│   │   ├── goals/                # CRUD objectifs
│   │   ├── notifications/        # Push notifications
│   │   └── user/                 # User management
│   ├── chesscom/
│   │   └── user/[username]/      # Pages utilisateur Chess.com
│   │       ├── page.tsx          # Dashboard principal
│   │       ├── stats/            # Statistiques avancées
│   │       ├── goals/            # Gestion des objectifs
│   │       └── compare/          # Comparaison joueurs
│   ├── auth/                     # Pages auth (signin, signup)
│   ├── layout.tsx                # Layout racine
│   └── page.tsx                  # Landing page
├── components/                   # Composants React réutilisables
│   ├── ui/                       # Composants UI de base (shadcn-style)
│   └── *.tsx                     # Composants métier
├── hooks/                        # Custom React hooks
│   ├── useCachedFetch.ts         # Fetch avec cache IndexedDB
│   └── useGoalsOffline.ts        # Gestion goals offline
├── lib/                          # Utilitaires et configs
│   ├── db/
│   │   └── indexedDB.ts          # Configuration IndexedDB
│   ├── notifications/
│   │   └── notificationTypes.ts  # 19 types de notifications
│   ├── auth.ts                   # Config NextAuth
│   ├── prisma.ts                 # Client Prisma singleton
│   └── utils.ts                  # Helpers (cn, formatters)
├── prisma/
│   └── schema.prisma             # Schéma base de données
├── public/
│   ├── manifest.json             # PWA manifest
│   ├── sw.js                     # Service Worker (généré)
│   └── icons/                    # App icons
├── styles/
│   └── globals.css               # Styles globaux + Tailwind
└── types/                        # TypeScript types
```

---

## Database Schema (Prisma)

### Modèles Actuels

```prisma
User {
  id                String
  email             String @unique
  password          String (hashed bcrypt)
  chesscom_username String?
  lichess_username  String?
  goals             Goal[]
  pushSubscriptions PushSubscription[]
  notificationSettings UserNotificationSettings?
}

Goal {
  id            String
  userId        String
  gameMode      String    // bullet, blitz, rapid, daily
  startRating   Int
  targetRating  Int
  targetDate    DateTime
  status        String    // active, completed, abandoned
}

PushSubscription {
  id        String
  userId    String
  endpoint  String
  p256dh    String
  auth      String
}

UserNotificationSettings {
  userId                    String @unique
  // 14+ boolean flags pour chaque type de notification
  goalReminder7Days         Boolean @default(true)
  winStreakAlert            Boolean @default(true)
  // ... etc
}
```

---

## API Integrations

### Chess.com API (Principal)

**Base URL** : `https://api.chess.com`

**Endpoints utilisés** :
- `GET /pub/player/{username}` - Profil joueur
- `GET /pub/player/{username}/stats` - Stats et ratings
- `GET /pub/player/{username}/games/archives` - Liste des archives
- `GET /pub/player/{username}/games/{year}/{month}` - Parties d'un mois

**Caching** :
- Stats cachées 24h dans IndexedDB
- Parties cachées 7 jours

**Rate Limiting** : Respecter les limites Chess.com (pas de limite documentée mais être raisonnable)

### Lichess API (Prévu V2.5)

**Base URL** : `https://lichess.org/api`
- Support OAuth2 optionnel
- Endpoints similaires à Chess.com

---

## Key Features

### 1. Dashboard Utilisateur (`/chesscom/user/[username]`)
- Ratings actuels (Bullet, Blitz, Rapid, Daily)
- Win/Loss/Draw stats avec winrate
- Distance par rapport au meilleur rating
- 6 dernières parties avec résultats
- Liens vers profil Chess.com

### 2. Statistiques Avancées (`/chesscom/user/[username]/stats`)
- Graphiques d'évolution du rating (filtres temporels)
- Prédiction de rating à 7 jours (régression linéaire)
- Tracking des milestones (500, 800, 1000, 1200+)
- Performance par couleur (Blancs vs Noirs)
- Patterns horaires de jeu
- Top 10 ouvertures avec winrates
- Export CSV

### 3. Objectifs (`/chesscom/user/[username]/goals`)
- Création d'objectifs par game mode
- Graphique progression réelle vs projetée
- Indicateurs : jours restants, % complété, on-track/behind
- Support offline avec sync

### 4. Comparaison (`/chesscom/user/[username]/compare`)
- Head-to-head contre n'importe quel joueur
- Filtres par time control
- Winrate, K/D ratio, streaks
- Performance par couleur
- Historique des parties paginé

### 5. Notifications Push (19 types)
- Goals : reminders, behind schedule, achieved
- Stats : win streaks, rating gains/losses, milestones
- Inactivity reminders
- Configurable par utilisateur

---

## Authentication

**Provider** : NextAuth.js avec Credentials
**Session** : JWT (30 jours d'expiration)
**Password** : bcrypt hash

**Flow** :
1. User s'inscrit avec email + password + chess.com username
2. Password hashé avec bcrypt
3. Session JWT créée avec `chesscom_username` inclus
4. Middleware protège les routes `/api/goals/*`, `/api/notifications/*`

**Pages** :
- `/auth/signin` - Connexion
- `/auth/signup` - Inscription

---

## PWA Features

### Service Worker
- Généré par `next-pwa`
- Stratégies de cache Workbox :
  - **Cache-first** : API Chess.com (7 jours TTL)
  - **Network-first** : API Goals (5 min cache)
  - **Stale-while-revalidate** : Assets statiques

### IndexedDB Stores
- `player-stats` : Cache des stats joueurs
- `game-archives` : Cache des parties
- `goals` : Objectifs avec sync status
- `offline-queue` : Opérations en attente
- `cache-metadata` : Timestamps de cache

### Offline Support
- Consultation des données cachées
- Création/modification/suppression de goals offline
- Sync automatique au retour online
- UI avec badges de sync status

---

## Coding Conventions

### TypeScript
- Strict mode activé
- Interfaces pour les props de composants
- Types séparés dans `/types`

### React Components
```tsx
// Naming : PascalCase
// Structure recommandée :
export default function ComponentName({ prop1, prop2 }: Props) {
  // 1. Hooks (useState, useEffect, custom hooks)
  // 2. Derived state / calculations
  // 3. Event handlers
  // 4. Early returns (loading, error states)
  // 5. Main render
}
```

### API Routes (App Router)
```typescript
// app/api/example/route.ts
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  // Validation
  // Logic
  return NextResponse.json({ data })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  // Validation
  // Logic
  return NextResponse.json({ data })
}
```

### Styling
- Tailwind CSS utilities
- `cn()` helper pour classes conditionnelles
- Dark mode par défaut (background sombre)
- Couleurs principales :
  - Primary/Success : `#47C47E` (vert)
  - Bullet : Rouge
  - Blitz : Jaune
  - Rapid : Bleu
  - Daily : Violet

### Data Fetching
- Client-side avec `useCachedFetch` hook
- Parallel fetching avec `Promise.all`
- Error boundaries pour les erreurs

---

## Environment Variables

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"

# Push Notifications (VAPID)
NEXT_PUBLIC_VAPID_PUBLIC_KEY="..."
VAPID_PRIVATE_KEY="..."

# (Futur - V2)
# STRIPE_SECRET_KEY=
# OPENAI_API_KEY=
```

---

## Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Prisma commands
npx prisma generate      # Generate client
npx prisma db push       # Push schema to DB
npx prisma studio        # Open DB GUI
npx prisma migrate dev   # Create migration

# Linting
npm run lint
```

---

## Business Context

### Plans Tarifaires (V2+)

| Plan | Prix | Cible |
|------|------|-------|
| **Gratuit** | 0€ | Joueurs occasionnels |
| **PRO** | 9,99€/mois | Joueurs sérieux |
| **ULTIMATE** | 29,99€/mois | Clubs & associations |

### Différenciateurs vs Chess.com/Lichess
1. **Focus progression** (pas le jeu)
2. **Objectifs structurés** avec tracking visuel
3. **Coach IA personnalisé** (V2)
4. **Analytics avancées** uniques
5. **Multi-plateforme** (Chess.com + Lichess unifié)
6. **Fonctionnalités clubs** (V3)

### Roadmap
Voir `TODO.md` pour la roadmap complète V2/V3.

---

## Common Tasks

### Ajouter une nouvelle page utilisateur
1. Créer `app/chesscom/user/[username]/nouvelle-page/page.tsx`
2. Utiliser `useCachedFetch` pour les données Chess.com
3. Ajouter lien dans la navigation (sidebar)

### Ajouter un type de notification
1. Ajouter dans `lib/notifications/notificationTypes.ts`
2. Ajouter champ boolean dans `UserNotificationSettings` (Prisma)
3. Ajouter logique de check dans `/api/cron/check-notifications`
4. Ajouter toggle dans le modal de settings

### Ajouter un endpoint API
1. Créer `app/api/nom/route.ts`
2. Implémenter GET/POST/PUT/DELETE
3. Utiliser `getServerSession` pour auth si nécessaire
4. Retourner `NextResponse.json()`

### Ajouter un graphique
1. Importer composants Recharts nécessaires
2. Préparer les données dans le bon format
3. Utiliser `ResponsiveContainer` pour le responsive
4. Appliquer le thème sombre (couleurs, grilles)

---

## Known Issues & Limitations

1. **Lichess** : UI préparée mais API non implémentée
2. **Notifications** : Nécessite cron job externe (`/api/cron/check-notifications`)
3. **iOS PWA** : Limitations sur les push notifications
4. **Chess.com API** : Données publiques uniquement, pas d'accès aux parties privées
5. **Cache** : Peut causer des données stale (refresh manuel parfois nécessaire)

---

## Testing

Pas de tests automatisés actuellement. À implémenter en V2 :
- Jest pour unit tests
- Playwright pour E2E tests
- MSW pour mock API

---

## Deployment

**Platform** : Vercel (recommandé pour Next.js)
**Database** : PostgreSQL (Vercel Postgres, Supabase, ou autre)

**Checklist déploiement** :
- [ ] Variables d'environnement configurées
- [ ] Base de données provisionnée
- [ ] `prisma migrate deploy` exécuté
- [ ] VAPID keys générées pour push notifications
- [ ] Cron job configuré pour notifications

---

## Contacts & Resources

- **Chess.com API Docs** : https://www.chess.com/news/view/published-data-api
- **Lichess API Docs** : https://lichess.org/api
- **Next.js Docs** : https://nextjs.org/docs
- **Prisma Docs** : https://www.prisma.io/docs
- **NextAuth Docs** : https://next-auth.js.org

---

*Ce fichier sert de contexte pour Claude. Mettre à jour après chaque changement majeur.*
