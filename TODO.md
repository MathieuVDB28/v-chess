# V-Chess Roadmap & TODO

## Stratégie de Monétisation

### Plans Tarifaires

| Feature | Gratuit | PRO (9,99€/mois) | ULTIMATE (29,99€/mois) |
|---------|---------|------------------|------------------------|
| Objectifs | 3 max | Illimités | Illimités |
| Historique | 3 mois | Complet | Complet |
| Analyses IA | 5/mois | Illimitées | Illimitées |
| Rapports PDF | 1/trimestre | Illimités | Illimités + personnalisables |
| Accountability Partners | 1 | 3 | Illimités |
| Clubs | - | Groupes 5 joueurs | Clubs 100 membres |
| Tournois | - | 5/an, 20 joueurs | Illimités, 100 joueurs |
| API Access | - | 1,000 req/mois | 10,000 req/mois |
| Mode Streamer | - | - | Widgets premium |

---

## V2.0 - IA & Intelligence (Q1 2026)

### Phase 1 : Infrastructure Monétisation

- [x] **Système de Plans & Abonnements**
  - [x] Intégration Stripe pour paiements
  - [x] Modèle Prisma pour subscriptions (plan, status, dates)
  - [x] Middleware de vérification des limites par plan
  - [x] Page pricing avec comparaison des plans
  - [x] Dashboard utilisateur avec gestion d'abonnement
  - [x] Webhooks Stripe pour gestion des événements (paiement, annulation, etc.)
  - [x] Période d'essai PRO de 14 jours
  - [x] Système de quotas (analyses IA, objectifs, etc.)

### Phase 2 : Coach IA Personnalisé (PRIORITÉ #1)

- [x] **Analyse de Style de Jeu**
  - [ ] Endpoint `/api/ai/analyze-style`
  - [ ] Extraction des 100 dernières parties via API Chess.com
  - [ ] Analyse GPT-4 du style (agressif/défensif, tactique/positionnel)
  - [ ] Détection des patterns de jeu (zeitnot, ouvertures faibles, finales)
  - [ ] Stockage des insights dans PostgreSQL
  - [ ] UI dashboard avec profil de joueur visuel

- [ ] **Conseils Contextuels Intelligents**
  - [ ] Analyse des horaires de jeu vs performance
  - [ ] Analyse des ouvertures vs winrate
  - [ ] Analyse du temps par coup vs erreurs
  - [ ] Génération de 5-10 conseils personnalisés
  - [ ] Notifications push avec conseils hebdomadaires
  - [ ] Page `/insights` avec tous les conseils

- [ ] **Plan d'Entraînement IA**
  - [ ] Endpoint `/api/ai/training-plan`
  - [ ] Génération de plan hebdomadaire basé sur objectifs
  - [ ] Suggestions de puzzles par thème (liens Lichess/Chess.com)
  - [ ] Suggestions d'ouvertures à étudier
  - [ ] Suggestions de finales à travailler
  - [ ] UI plan d'entraînement avec checklist
  - [ ] Ajustement automatique selon progression

### Phase 3 : Analyseur de Parties Stockfish + IA

- [ ] **Intégration Stockfish**
  - [ ] Setup Stockfish WASM ou API externe (lichess.org/api)
  - [ ] Endpoint `/api/analysis/game`
  - [ ] Analyse de parties PGN (blunders, mistakes, inaccuracies)
  - [ ] Calcul centipawn loss par coup
  - [ ] Graphique d'évaluation interactif (Recharts)
  - [ ] Stockage des analyses en cache (IndexedDB + PostgreSQL)

- [ ] **Explications IA des Erreurs**
  - [ ] Pour chaque erreur, envoi position à GPT-4
  - [ ] Génération d'explications en langage naturel
  - [ ] Suggestions de meilleurs coups avec justification
  - [ ] UI annotée avec explications inline
  - [ ] Export des analyses en PDF

- [ ] **Détection de Thèmes Récurrents**
  - [ ] Agrégation des erreurs sur N parties
  - [ ] Catégorisation par thème (tactiques ratées, mauvaises finales, etc.)
  - [ ] Dashboard des erreurs fréquentes
  - [ ] Liens vers drills recommandés

### Phase 4 : Répertoire d'Ouvertures Intelligent

- [x] **Construction Automatique du Répertoire**
  - [ ] Extraction des ouvertures jouées (ECO codes)
  - [ ] Arbre d'ouvertures avec statistiques (winrate par variante)
  - [ ] Détection des transpositions
  - [ ] Modèle Prisma pour OpeningRepertoire
  - [ ] UI arbre interactif (tree view)

- [ ] **Suggestions IA de Nouvelles Ouvertures**
  - [ ] Analyse des faiblesses dans le répertoire actuel
  - [ ] Suggestions basées sur style et niveau ELO
  - [ ] Comparaison avec ouvertures populaires à votre niveau
  - [ ] Liens vers ressources d'apprentissage

- [ ] **Entraîneur d'Ouvertures (Flashcards)**
  - [ ] Mode quiz avec positions de vos lignes
  - [ ] Système de spaced repetition (SM-2 algorithm)
  - [ ] Suivi de progression par ligne
  - [ ] Notifications de révision
  - [ ] Statistiques d'apprentissage

- [ ] **Préparation vs Adversaire**
  - [ ] Input nom d'adversaire Chess.com/Lichess
  - [ ] Analyse de son répertoire d'ouvertures
  - [ ] Suggestions de lignes surprises
  - [ ] Faiblesses détectées dans son jeu
  - [ ] PDF de préparation exportable

### Phase 5 : Analytics Ultra-Avancées

- [x] **Heatmaps & Visualisations**
  - [ ] Heatmap de l'échiquier (où vont vos pièces)
  - [ ] Graphique de cohérence (variance des performances)
  - [ ] Détection de tilt (séries de défaites rapides)
  - [ ] Winrate par heure (graphique 24h)
  - [ ] Meilleurs jours de la semaine
  - [ ] Impact longueur de session sur performance

- [ ] **Rapports Mensuels PDF**
  - [ ] Génération automatique fin de mois (cron job)
  - [ ] Template PDF avec résumé de progression
  - [ ] Top 3 victoires et défaites analysées
  - [ ] Insights IA personnalisés
  - [ ] Objectifs suggérés pour le mois suivant
  - [ ] Design moderne (react-pdf ou puppeteer)
  - [ ] Bouton de partage social (Twitter, Discord)

### Phase 6 : Curriculum Personnalisé

- [x] **Évaluation de Niveau Initiale**
  - [x] Quiz de 20 positions (tactiques, finales, stratégie)
  - [x] Scoring par catégorie
  - [x] Stockage du profil de compétences
  - [x] UI résultats avec radar chart

- [x] **Plan d'Études Généré**
  - [x] Curriculum par objectif ELO (1200→1400, 1400→1600, etc.)
  - [x] Semaines d'apprentissage structurées
  - [x] Liens vers ressources externes (Lichess Puzzles, YouTube)
  - [x] Intégration vidéos recommandées (GothamChess, Naroditsky)
  - [x] Suivi de progression avec checkboxes
  - [x] Ajustements IA selon résultats

---

## V2.5 - Social Lite (Q2 2026)

### Phase 7 : Intégration Lichess Complète

- [ ] **API Lichess**
  - [ ] Endpoint `/api/lichess/stats`
  - [ ] Fetch ratings et historique de parties
  - [ ] Fetch archives de parties
  - [ ] Authentification OAuth2 Lichess (optionnel)

- [ ] **Dashboard Multi-Plateforme**
  - [ ] Vue combinée Chess.com + Lichess
  - [ ] Comparaison des ratings entre plateformes
  - [ ] Graphique d'évolution unifié
  - [ ] Stats agrégées (total parties, winrate global)
  - [ ] Sync automatique des deux comptes

### Phase 8 : Accountability Partners

- [ ] **Système de Binômes**
  - [ ] Modèle Prisma pour Partnerships
  - [ ] Recherche de partenaires par niveau/objectifs
  - [ ] Invitations et acceptations
  - [ ] Partage d'objectifs mutuels
  - [ ] Vue comparative de progression

- [ ] **Notifications Sociales**
  - [ ] "Votre partenaire a gagné 50 ELO cette semaine !"
  - [ ] Encouragements automatiques
  - [ ] Rappels d'activité mutuelle

- [ ] **Challenges Amicaux**
  - [ ] Création de challenges (premier à 1500 ELO)
  - [ ] Suivi côte à côte
  - [ ] Célébrations et badges

### Phase 9 : Gamification Avancée

- [ ] **Système de Badges & Achievements**
  - [ ] Modèle Prisma pour UserBadges
  - [ ] 30+ badges à débloquer :
    - [ ] "Marathon Master" : 100 parties/mois
    - [ ] "Come-back King" : Victoire après 3 défaites
    - [ ] "Speed Demon" : 50 parties bullet/semaine
    - [ ] "Grinder" : 30 jours consécutifs
    - [ ] "Giant Slayer" : Battre +200 ELO
    - [ ] "Opening Master - [Opening]" : 50 parties avec une ouverture
    - [ ] "Endgame Specialist" : 80%+ winrate en finales
    - [ ] "Night Owl" : 100 parties après minuit
    - [ ] "Early Bird" : 100 parties avant 8h
    - [ ] "Consistency King" : Variance <50 ELO sur 30 jours
  - [ ] Notifications de badges débloqués
  - [ ] UI collection de badges (profil public)

- [ ] **Système de Niveaux & XP**
  - [ ] XP pour parties jouées, objectifs atteints, badges
  - [ ] Niveaux : Bronze → Silver → Gold → Platinum → Diamond → Master
  - [ ] Progress bar de niveau
  - [ ] Récompenses par niveau (thèmes UI, badges profil)

- [ ] **Leaderboards**
  - [ ] Classement hebdomadaire/mensuel
  - [ ] Catégories : Progression, Parties, Winrate, XP
  - [ ] Filtres par pays, niveau ELO
  - [ ] Top 10 avec récompenses visuelles

### Phase 10 : Mode Streamer

- [ ] **Widget Overlay OBS/Streamlabs**
  - [ ] Page `/widget/[username]` (iframe-friendly)
  - [ ] Affichage rating temps réel
  - [ ] Objectifs et progression
  - [ ] Stats de session (W/L/D)
  - [ ] Personnalisation couleurs et taille

- [ ] **Animations & Alertes**
  - [ ] Animation milestone atteint
  - [ ] Animation série de victoires
  - [ ] Son optionnel

---

## V3.0 - Clubs & Perfectionnement (Q3 2026)

### Phase 11 : Clubs & Équipes (ULTIMATE)

- [ ] **Infrastructure Clubs**
  - [ ] Modèle Prisma : Club, ClubMember, ClubRole
  - [ ] Création de club (nom, description, logo)
  - [ ] Rôles : Owner, Admin, Coach, Member
  - [ ] Invitations par lien ou email
  - [ ] Page publique du club

- [ ] **Dashboard Club**
  - [ ] Vue d'ensemble des membres (cards avec stats)
  - [ ] Rating moyen du club avec évolution
  - [ ] Nombre de parties jouées (total club)
  - [ ] Taux d'activité des membres
  - [ ] Classement interne
  - [ ] Filtres par game mode

- [ ] **Objectifs Collectifs**
  - [ ] Modèle Prisma : ClubGoal
  - [ ] "Le club doit atteindre 1500 ELO moyen"
  - [ ] Suivi de progression collective
  - [ ] Contributions individuelles visibles
  - [ ] Notifications pour encourager membres en retard

- [ ] **Gestion par les Coachs**
  - [ ] Vue détaillée de chaque membre
  - [ ] Assignation d'objectifs personnalisés
  - [ ] Suivi d'assiduité et engagement
  - [ ] Notes privées sur chaque joueur
  - [ ] Export PDF rapports de club

- [ ] **Messagerie Interne**
  - [ ] Chat de club (temps réel avec WebSocket/Pusher)
  - [ ] Canaux : Général, Annonces, Coaching
  - [ ] Mentions @membre
  - [ ] Épingler messages importants

- [ ] **Matchs Inter-Clubs**
  - [ ] Challenges entre clubs
  - [ ] Système de points (victoires = points)
  - [ ] Tableau des résultats
  - [ ] Historique des confrontations

### Phase 12 : Tournois & Compétitions

- [ ] **Suivi Automatique de Tournois**
  - [ ] Import tournoi Chess.com/Lichess par ID
  - [ ] Fetch automatique des résultats
  - [ ] Stats spécifiques (rating performance, classement)
  - [ ] Historique des tournois joués

- [ ] **Tournois Privés V-Chess**
  - [ ] Modèle Prisma : Tournament, TournamentPlayer, TournamentRound
  - [ ] Formats : Round-robin, Swiss
  - [ ] Appariements automatiques (algorithme Swiss)
  - [ ] Saisie manuelle des résultats
  - [ ] Tableau final avec podium
  - [ ] Notifications de matchs à jouer

- [ ] **Préparation Tournois**
  - [ ] 7 jours avant : plan de préparation IA
  - [ ] Puzzles ciblés quotidiens
  - [ ] Révision d'ouvertures
  - [ ] Conseils mentaux
  - [ ] Rappels quotidiens

### Phase 13 : Simulateur de Finales

- [ ] **Entraînement de Finales**
  - [ ] Intégration Stockfish pour jouer contre
  - [ ] Finales de base :
    - [ ] Roi + Dame vs Roi
    - [ ] Roi + Tour vs Roi
    - [ ] Roi + 2 Fous vs Roi
    - [ ] Roi + Pion vs Roi (opposition, carré)
  - [ ] Finales intermédiaires :
    - [ ] Roi + Tour + Pion vs Roi + Tour
    - [ ] Finales de pions complexes
    - [ ] Roi + Fou + Cavalier vs Roi
  - [ ] Progression par difficulté (débloquer niveaux)

- [ ] **Détection de Faiblesses en Finales**
  - [ ] Analyse des finales mal jouées dans vos parties
  - [ ] Assignation automatique de drills
  - [ ] Suivi de progression par type de finale

### Phase 14 : Bibliothèque de Positions Critiques

- [ ] **Extraction Automatique**
  - [ ] Identifier positions clés des parties perdues
  - [ ] Classifier par thème (tactique ratée, finale perdue, etc.)
  - [ ] Stockage dans modèle Prisma : CriticalPosition

- [ ] **Flashcards Interactives**
  - [ ] Mode entraînement avec vos positions
  - [ ] "Trouvez le meilleur coup"
  - [ ] Spaced repetition
  - [ ] Stats de maîtrise

- [ ] **Bibliothèque Communautaire (PRO)**
  - [ ] Partage de positions entre utilisateurs
  - [ ] Filtres : niveau ELO, type, ouverture
  - [ ] Upvotes/downvotes
  - [ ] Collections personnalisées

### Phase 15 : Mental Training

- [ ] **Tracker d'Humeur**
  - [ ] Modal avant chaque session : "Comment vous sentez-vous ?"
  - [ ] Échelle 1-5 ou emojis
  - [ ] Corrélation humeur vs performance (graphique)
  - [ ] Insights IA sur patterns mentaux

- [ ] **Méditation Guidée**
  - [ ] Audios de 3-5 min (concentration avant partie)
  - [ ] Exercices de respiration anti-tilt
  - [ ] Intégration avec notifications (rappel avant session)

- [ ] **Journal de Réflexion**
  - [ ] Notes après chaque session
  - [ ] Prompts : "Qu'avez-vous appris ?", "Quelle erreur éviter ?"
  - [ ] Historique consultable
  - [ ] Insights IA sur vos réflexions

### Phase 16 : API Publique

- [ ] **Documentation & Endpoints**
  - [ ] Documentation Swagger/OpenAPI
  - [ ] Endpoints :
    - [ ] GET `/api/v1/users/{username}/stats`
    - [ ] GET `/api/v1/users/{username}/goals`
    - [ ] GET `/api/v1/users/{username}/games`
    - [ ] GET `/api/v1/clubs/{id}/members`
  - [ ] Rate limiting par plan
  - [ ] API keys management

- [ ] **Webhooks**
  - [ ] Events : goal_completed, milestone_reached, badge_unlocked
  - [ ] Configuration URL de destination
  - [ ] Retry logic

- [ ] **Intégration Discord**
  - [ ] Bot Discord officiel V-Chess
  - [ ] Commandes : `/stats`, `/compare`, `/leaderboard`
  - [ ] Notifications dans channels

### Phase 17 : Assistant Temps Réel (Widget PWA)

- [ ] **Widget Coaching Mental**
  - [ ] Page `/live-coach` (popup/widget)
  - [ ] Timer intelligent (alerte si jeu trop rapide)
  - [ ] Vibration/son si pattern de blunder détecté
  - [ ] Rappels positionnels personnalisés
  - [ ] PAS de suggestions de coups (anti-triche)

- [ ] **Exercices de Respiration**
  - [ ] Détection série de défaites
  - [ ] Proposition pause + exercice 2 min
  - [ ] Animation guidée

---

## Backlog (V4+)

### Fonctionnalités Futures Potentielles

- [ ] **Analyse Vidéo de Parties**
  - [ ] Upload vidéo de partie OTB
  - [ ] Reconnaissance OCR/vision des positions
  - [ ] Analyse automatique

- [ ] **Coaching Humain Marketplace**
  - [ ] Mise en relation avec coachs certifiés
  - [ ] Booking de sessions
  - [ ] Paiement intégré

- [ ] **Puzzles Personnalisés**
  - [ ] Génération de puzzles basés sur vos faiblesses
  - [ ] Puzzles extraits de vos propres parties

- [ ] **Mode Étude Collaboratif**
  - [ ] Analyse de parties en groupe (temps réel)
  - [ ] Annotations partagées
  - [ ] Voice chat intégré

- [ ] **Extension Chrome/Firefox**
  - [ ] Overlay sur Chess.com/Lichess
  - [ ] Stats en temps réel pendant navigation

- [ ] **App Mobile Native**
  - [ ] React Native ou Flutter
  - [ ] Notifications push natives
  - [ ] Widgets iOS/Android

- [ ] **Intégration Chess24/Chess.org**
  - [ ] Support de plateformes supplémentaires

- [ ] **Mode Tournoi OTB (Over The Board)**
  - [ ] Suivi de tournois physiques
  - [ ] Saisie manuelle de parties
  - [ ] Calcul de rating FIDE estimé

---

## Notes Techniques

### Stack Technique V2+

- **Paiements** : Stripe (subscriptions, webhooks)
- **IA** : OpenAI GPT-4 API (analyses, conseils)
- **Analyse échecs** : Stockfish WASM ou lichess.org/api
- **Temps réel** : Pusher ou Socket.io (chat clubs)
- **PDF** : react-pdf ou Puppeteer
- **Emails** : Resend ou SendGrid (notifications, rapports)
- **Cron jobs** : Vercel Cron ou externe (rapports mensuels)

### Modèles Prisma à Ajouter

```prisma
model Subscription {
  id            String   @id @default(cuid())
  userId        String   @unique
  user          User     @relation(fields: [userId], references: [id])
  plan          String   // free, pro, ultimate
  status        String   // active, canceled, past_due
  stripeId      String?
  currentPeriodEnd DateTime?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model AIAnalysis {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  type          String   // style, game, training_plan
  content       Json
  createdAt     DateTime @default(now())
}

model OpeningRepertoire {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  eco           String
  name          String
  moves         String
  stats         Json     // winrate, games played, etc.
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model Badge {
  id            String   @id @default(cuid())
  code          String   @unique
  name          String
  description   String
  icon          String
  category      String
  requirement   Json
}

model UserBadge {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  badgeId       String
  badge         Badge    @relation(fields: [badgeId], references: [id])
  unlockedAt    DateTime @default(now())
  @@unique([userId, badgeId])
}

model Partnership {
  id            String   @id @default(cuid())
  user1Id       String
  user2Id       String
  status        String   // pending, active, ended
  createdAt     DateTime @default(now())
}

model Club {
  id            String   @id @default(cuid())
  name          String
  description   String?
  logo          String?
  ownerId       String
  members       ClubMember[]
  goals         ClubGoal[]
  createdAt     DateTime @default(now())
}

model ClubMember {
  id            String   @id @default(cuid())
  clubId        String
  club          Club     @relation(fields: [clubId], references: [id])
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  role          String   // owner, admin, coach, member
  joinedAt      DateTime @default(now())
  @@unique([clubId, userId])
}

model Tournament {
  id            String   @id @default(cuid())
  name          String
  clubId        String?
  format        String   // swiss, round_robin
  status        String   // upcoming, in_progress, completed
  players       TournamentPlayer[]
  rounds        TournamentRound[]
  createdAt     DateTime @default(now())
}
```

### Variables d'Environnement à Ajouter

```env
# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# OpenAI
OPENAI_API_KEY=

# Pusher (temps réel)
PUSHER_APP_ID=
PUSHER_KEY=
PUSHER_SECRET=
NEXT_PUBLIC_PUSHER_KEY=

# Email
RESEND_API_KEY=
```

---

## Métriques de Succès

### KPIs à Suivre

- **Acquisition** : Nouveaux utilisateurs/mois
- **Activation** : % utilisateurs créant un objectif
- **Rétention** : % utilisateurs actifs après 30 jours
- **Revenue** : MRR, conversion gratuit→payant
- **Engagement** : Analyses IA/utilisateur, temps sur app

### Objectifs V2 Launch

- [ ] 1,000 utilisateurs actifs
- [ ] 100 abonnés PRO
- [ ] 4.5+ rating App Store/Play Store
- [ ] <2s temps de chargement moyen

---

*Dernière mise à jour : Janvier 2026*
