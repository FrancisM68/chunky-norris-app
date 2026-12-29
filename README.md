# Chunky Norris

A web app for small animal rescues. It replaces spreadsheets with proper records for animals, treatments, foster placements and trap-neuter-return (TNR) work.

Work in progress. All names, contact details and records in this repository are invented sample data.

## What it does

- Back office for animals, treatments and TNR records
- Foster view for logging treatments
- Role-based access (for example, admin and foster)
- One PostgreSQL schema per rescue, so tenants stay separate

## Stack

Next.js, TypeScript, PostgreSQL, Prisma, Auth.js and Vitest. Built with Claude Code.

## Run it

1. `npm install`
2. Create `.env` with `DATABASE_URL` and `AUTH_SECRET`
3. `npx prisma generate`, then `npx prisma db push`
4. `npx tsx scripts/reseed-dev.ts --password <choose one>`
5. `npm run dev`

Tests: `npm test`
