import "dotenv/config";
import { prisma } from "./lib/prisma";
import { ensureRecognitionTable } from "./lib/recognitionMigration";
async function main() {
  // This command is called by the website admin Render Docker entrypoint only.
  // Vercel and development environments do not run it.
  await ensureRecognitionTable(prisma, "construct_scenery_database");
  console.log("Recognition schema verified; existing records unchanged.");
}
main().catch(() => {console.error("Recognition migration failed; deployment blocked.");process.exitCode=1;}).finally(()=>prisma.$disconnect());
