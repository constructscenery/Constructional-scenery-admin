import { test } from "node:test";
import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import { ensureRecognitionTable } from "./recognitionMigration";
test("disposable PostgreSQL: additive, idempotent, preserves existing tables and rows, rejects wrong target",async()=>{
 const url=new URL(process.env.DATABASE_URL??"");
 if(url.hostname!=="127.0.0.1"||url.pathname!=="/recognition_test")throw new Error("Disposable test database required");
 const p=new PrismaClient();
 try {
  await p.$executeRaw`CREATE TABLE public."User" (id integer PRIMARY KEY, name text)`;
  await p.$executeRaw`CREATE TABLE public."Project" (id integer PRIMARY KEY)`;
  await p.$executeRaw`CREATE TABLE public."HeroSection" (id integer PRIMARY KEY)`;
  await p.$executeRaw`INSERT INTO public."User" VALUES(1,'synthetic')`;
  await assert.rejects(()=>ensureRecognitionTable(p,"wrong_database"),/unexpected database/);
  await ensureRecognitionTable(p,"recognition_test");
  const saved=await p.recognitionSection.create({data:{id:1,content:{enabled:false},revision:1}});
  await Promise.all([ensureRecognitionTable(p,"recognition_test"),ensureRecognitionTable(p,"recognition_test")]);
  assert.deepEqual(await p.recognitionSection.findUnique({where:{id:1}}),saved);
  const baseline=await p.$queryRaw<Array<{name:string}>>`SELECT name FROM public."User" WHERE id=1`;
  assert.equal(baseline[0].name,"synthetic");
  await p.$executeRaw`ALTER TABLE public."RecognitionSection" ADD COLUMN unexpected text`;
  await assert.rejects(()=>ensureRecognitionTable(p,"recognition_test"),/incompatible existing table/);
  assert.equal(await p.recognitionSection.count(),1);
 }finally{await p.$disconnect();}
});
