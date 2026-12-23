-- Les objectifs existants restent sur Chess.com grâce à la valeur par défaut
ALTER TABLE "Goal" ADD COLUMN "platform" TEXT NOT NULL DEFAULT 'chesscom';
