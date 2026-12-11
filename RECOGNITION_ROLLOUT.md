# Recognition rollout (development branch only)

Companion website branch: constructscenery/Constructional-scenery / feature/awards-recognition.

The new admin screen is /recognition, using the existing login and media upload. Content is stored as a singleton JSON document with a revision number, so a stale editor cannot overwrite a later save. Array order determines the featured production and list order. All initial awards and credits are editable unpublished drafts copied from the visual proof; verify award categories, years, production credits and image rights before publishing. H&M Come Together is excluded. No new external links.

## Before deployment

The current repository tree has no tracked Prisma migration history. Do NOT run reset, seed, or a destructive migration. Confirm the actual staging and production migration baselines with the existing deployment owner. The supplied prisma/recognition-additive.sql creates one new table only; review it against the target schema and apply via the team's approved migration procedure after a backup. Do not assume migrate deploy will pick up this standalone SQL. No other database tables need to change.

1. Use a staging database, apply the additive SQL, regenerate Prisma client, and run:
   - npm ci
   - npx prisma generate
   - npm run build
   - npx tsx --test src/schemas/recognition.test.ts
   - cd client && npm ci && npm run build
2. Build the website branch using its existing npm ci and npm run build.
3. With the staging API and admin connected, test login, GET /api/recognition/admin, protected PUT, unauthenticated admin requests (401), invalid data (400), conflicting revisions (409), media-library image upload and selection, draft editing, add/remove/reorder, hide/unhide and section enable/disable. Public GET /api/recognition must return null when hidden and never return hidden entries. Confirm no stale data or external image hotlinks.
4. In the staging website, verify the layout directly above Footer, desktop/mobile, light/dark, keyboard and error states. With the API unavailable, the section should be absent and existing content should still render. Confirm a saved update is visible after reload.
5. After review, deploy the additive DB change before the API, then admin and website. Confirm the correct VITE_API_URL and ALLOWED_ORIGINS. Leave section disabled until approved photos have been uploaded and individual awards/credits verified. Enable and save only when ready.
6. Rollback: disable the section through admin if available, or roll back website/API code. Leave the new table intact to preserve content; do not drop it automatically.

No production deployment or data migration has been performed as part of this branch.
