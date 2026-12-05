CREATE TYPE "ValueChainArea" AS ENUM ('ENGENHARIA', 'PROJETOS', 'FABRICACAO', 'MONTAGEM', 'FORNECEDORES', 'TECNOLOGIA');

CREATE TYPE "ProjectOwnerRole" AS ENUM ('WORKER', 'COMPANY');

CREATE TYPE "ProjectStatus" AS ENUM ('PUBLISHED', 'REMOVED');

ALTER TABLE "Company" ADD COLUMN     "area" "ValueChainArea",
ADD COLUMN     "description" TEXT,
ADD COLUMN     "publicProfile" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "services" TEXT[] DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "Worker" ADD COLUMN     "area" "ValueChainArea",
ADD COLUMN     "city" TEXT,
ADD COLUMN     "headline" TEXT,
ADD COLUMN     "publicProfile" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "state" TEXT;

CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "ownerRole" "ProjectOwnerRole" NOT NULL,
    "ownerId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "area" "ValueChainArea" NOT NULL,
    "city" TEXT,
    "state" TEXT,
    "year" INTEGER,
    "photos" JSONB NOT NULL DEFAULT '[]',
    "status" "ProjectStatus" NOT NULL DEFAULT 'PUBLISHED',
    "removalReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Project_ownerRole_ownerId_idx" ON "Project"("ownerRole", "ownerId");

CREATE INDEX "Project_status_createdAt_idx" ON "Project"("status", "createdAt");

CREATE INDEX "Company_publicProfile_status_idx" ON "Company"("publicProfile", "status");

CREATE INDEX "Worker_publicProfile_status_idx" ON "Worker"("publicProfile", "status");

