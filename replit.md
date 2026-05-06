# Boodschappenlijst

Een gedeelde boodschappenlijst-app voor koppels en gezinnen. Meerdere lijsten, automatische categorisering, real-time synchronisatie via polling, en de mogelijkheid om producten tussen lijsten te verplaatsen of kopiëren.

## Run & Operate

- `pnpm run typecheck` — typecheck alle packages
- `pnpm run build` — typecheck + build
- `pnpm --filter @workspace/api-spec run codegen` — regenereer API hooks en Zod schemas
- `pnpm --filter @workspace/db run push` — push DB schema (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server lokaal

Vereiste env vars: `DATABASE_URL`, `SESSION_SECRET`, `PORT`, `BASE_PATH`

## Stack

- **Monorepo**: pnpm workspaces
- **Node.js**: 24
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validatie**: Zod (zod/v4), drizzle-zod
- **API codegen**: Orval (vanuit OpenAPI spec)
- **Frontend**: React + Vite (wouter routing, TanStack Query)
- **Build**: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (single source of truth)
- `lib/db/src/schema/` — DB tabellen: lists, categories, items
- `artifacts/api-server/src/routes/` — Express routes (lists, categories, items, health)
- `artifacts/api-server/src/lib/categorize.ts` — Dutch keyword-based auto-categorisatie
- `artifacts/boodschappen/src/` — React frontend
- `lib/api-client-react/src/generated/` — gegenereerde React Query hooks
- `lib/api-zod/src/generated/` — gegenereerde Zod schemas

## Architecture decisions

- **Geen winkel-per-product**: aparte lijsten per winkel (Aldi, AH, etc.) in plaats van winkel-attribuut per product
- **Auto-categorisatie**: Dutch keyword lookup in `categorize.ts`, overschrijfbaar per product
- **Categorieën zijn globaal**: gedeeld across alle lijsten, editeerbaar
- **Real-time sync via polling**: frontend pollt elke 3s (refetchInterval) voor shared list sync
- **Move/copy**: items verplaatsen of kopiëren tussen lijsten via POST /items/:id/transfer
- **Purchase history**: elke check-off schrijft een snapshot naar `purchase_history` (naam, categorie, lijst, tijdstip); stats routes lezen hieruit
- **AI recepten**: `artifacts/api-server/src/routes/recipes.ts` roept OpenAI aan (gpt-5) met unchecked ingrediënten; resultaat 10 min gecached in memory

## Product

- Meerdere boodschappenlijsten aanmaken, hernoemen en verwijderen
- Producten toevoegen met automatische categoriebepaling (Dutch keywords)
- Sorteren op naam of categorie (niet-afgevinkte items)
- Afgevinkte items altijd onderaan, lichtgrijs, alfabetisch gesorteerd
- Producten verplaatsen of kopiëren naar een andere lijst
- Iedereen met de link kan lijsten bekijken en bewerken
- Statistiekentab met overzicht (KPI-kaarten, top 5, weekdagverdeling, categoriegrafieken) en alle-producten-detailweergave
- "Lang niet gekocht" sectie voor producten ouder dan 14 dagen
- Receptentab: AI genereert 5 recepten op basis van actieve lijstingrediënten, met vegetarische optie, matchscore, en links naar AH Allerhande en Libelle Lekker; server-side cache van 10 minuten

## User preferences

- App volledig in het Nederlands (UI, labels, lege-staten, foutmeldingen)
- Geen emojis in de UI
- Geen winkel-attribuut per product (aparte lijsten per winkel)

## Gotchas

- Na wijziging in `openapi.yaml`: altijd codegen opnieuw draaien
- `lib/api-zod/src/index.ts` mag alleen `export * from "./generated/api"` bevatten (orval genereert anders conflicten)
- `orval.config.ts`: `indexFiles: false` en geen `schemas` optie voor zod output

## Pointers

- `.local/skills/pnpm-workspace/references/openapi.md` — OpenAPI + codegen
- `.local/skills/pnpm-workspace/references/server.md` — Express route conventies
- `.local/skills/pnpm-workspace/references/db.md` — Drizzle schema
