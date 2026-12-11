-- Additive deployment SQL; run only against the intended database after backup and staging validation.
-- No existing tables or data are changed.
CREATE TABLE IF NOT EXISTS "RecognitionSection" (
  "id" INTEGER NOT NULL PRIMARY KEY,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "content" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
