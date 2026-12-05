import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// why: `prisma migrate dev` stamps step markers ("-- CreateEnum", "-- AlterTable")
// into every migration.sql, and the harness comment gate blocks the session on
// them as undeclared comments. They carry nothing the SQL below them doesn't say.
const PRISMA_STEP_MARKER = /^-- [A-Z][A-Za-z]+\r?$/;

const apiRoot = resolve(import.meta.dirname, "..");
const migrationsDir = join(apiRoot, "prisma", "migrations");

// hazard: only migrations git has never seen are touched. Prisma checksums
// every applied migration.sql, so editing a committed one makes
// `prisma migrate dev` report drift and offer to reset the database.
const untracked = execFileSync(
  "git",
  ["ls-files", "--others", "--exclude-standard", "--", migrationsDir],
  { cwd: apiRoot, encoding: "utf8" },
)
  .split("\n")
  .filter((path) => path.endsWith("migration.sql"));

let removed = 0;
for (const relativePath of untracked) {
  const file = join(apiRoot, relativePath);
  const lines = readFileSync(file, "utf8").split("\n");
  const kept = lines.filter((line) => !PRISMA_STEP_MARKER.test(line));
  if (kept.length !== lines.length) {
    writeFileSync(file, kept.join("\n"));
    removed += lines.length - kept.length;
    console.log(
      `${relativePath}: ${lines.length - kept.length} marcador(es) removido(s)`,
    );
  }
}

console.log(
  removed === 0
    ? "Nenhum marcador do Prisma em migrations novas."
    : `Total: ${removed} marcador(es) removido(s).`,
);
