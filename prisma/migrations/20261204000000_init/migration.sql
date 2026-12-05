CREATE TYPE "StudyType" AS ENUM ('teoria', 'questoes', 'revisao');
CREATE TYPE "StudyStatus" AS ENUM ('active', 'paused', 'finished');

CREATE TABLE "collections" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "notebooks" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "collection_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notebooks_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "topics" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "content" TEXT,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "notebook_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "topics_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "study_sessions" (
    "id" SERIAL NOT NULL,
    "type" "StudyType" NOT NULL,
    "status" "StudyStatus" NOT NULL DEFAULT 'active',
    "duration_seconds" INTEGER NOT NULL DEFAULT 0,
    "active_since" TIMESTAMP(6),
    "finished_at" TIMESTAMP(6),
    "notebook_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "study_sessions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "notebooks_collection_id_idx" ON "notebooks"("collection_id");
CREATE INDEX "topics_notebook_id_idx" ON "topics"("notebook_id");
CREATE INDEX "study_sessions_notebook_id_idx" ON "study_sessions"("notebook_id");

ALTER TABLE "notebooks" ADD CONSTRAINT "notebooks_collection_id_fkey"
    FOREIGN KEY ("collection_id") REFERENCES "collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "topics" ADD CONSTRAINT "topics_notebook_id_fkey"
    FOREIGN KEY ("notebook_id") REFERENCES "notebooks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "study_sessions" ADD CONSTRAINT "study_sessions_notebook_id_fkey"
    FOREIGN KEY ("notebook_id") REFERENCES "notebooks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
