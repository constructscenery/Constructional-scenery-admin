import { PrismaClient } from "@prisma/client";

// Narrow, repeatable migration for the website admin service only.
// No seed/reset, no permissions changes and no changes to existing tables.
export async function ensureRecognitionTable(prisma: PrismaClient, expectedDatabase: string) {
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SET LOCAL lock_timeout = '3s'`;
    await tx.$executeRaw`SET LOCAL statement_timeout = '15s'`;
    const [identity] = await tx.$queryRaw<Array<{ db:string; schema:string; baseline:boolean }>>`
      SELECT current_database() AS db, current_schema() AS schema,
      (to_regclass('public."User"') IS NOT NULL AND to_regclass('public."Project"') IS NOT NULL
        AND to_regclass('public."HeroSection"') IS NOT NULL) AS baseline`;
    if (!identity || identity.db !== expectedDatabase || identity.schema !== 'public' || !identity.baseline)
      throw new Error('Recognition migration: unexpected database or website schema');
    // Serialise concurrent service starts.
    await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(20261211, 63677)`;
    await tx.$executeRaw`
      CREATE TABLE IF NOT EXISTS public."RecognitionSection" (
        "id" INTEGER NOT NULL PRIMARY KEY,
        "revision" INTEGER NOT NULL DEFAULT 1,
        "content" JSONB NOT NULL,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`;
    const columns = await tx.$queryRaw<Array<{column_name:string; data_type:string; is_nullable:string}>>`
      SELECT column_name,data_type,is_nullable FROM information_schema.columns
      WHERE table_schema='public' AND table_name='RecognitionSection'`;
    const expected: Record<string,string> = {id:'integer',revision:'integer',content:'jsonb',updatedAt:'timestamp without time zone'};
    if(columns.length!==4 || columns.some(c=>expected[c.column_name]!==c.data_type || c.is_nullable!=='NO'))
      throw new Error('Recognition migration: incompatible existing table');
    const [pk]=await tx.$queryRaw<Array<{ok:boolean}>>`
      SELECT EXISTS (SELECT 1 FROM pg_constraint c
      WHERE c.conrelid='public."RecognitionSection"'::regclass AND c.contype='p'
      AND c.conkey=ARRAY[(SELECT attnum FROM pg_attribute WHERE attrelid=c.conrelid AND attname='id')]) AS ok`;
    if(!pk?.ok)throw new Error('Recognition migration: incompatible primary key');
    // Verify the generated Prisma model can read the table, without inserting content.
    await tx.recognitionSection.findUnique({where:{id:1}});
  }, {maxWait:5000, timeout:30000});
}
