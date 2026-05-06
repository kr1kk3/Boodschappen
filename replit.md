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
- **Maaltijdgeschiedenis**: afvinken in "Wat schaft de pot?" schrijft naar `meal_history` (naam, tijdstip); basis voor favoriet gerecht en "Alle gerechten" tab

## Product

- **"Wat schaft de pot?"** tab (startpagina): één doorlopende maaltijdenlijst, alfabetisch, afvinken = gekookt (opgeslagen in meal_history)
- Meerdere boodschappenlijsten aanmaken, hernoemen en verwijderen
- Producten toevoegen met automatische categoriebepaling (Dutch keywords)
- Sorteren op naam of categorie (niet-afgevinkte items)
- Afgevinkte items altijd onderaan, lichtgrijs, alfabetisch gesorteerd
- Producten verplaatsen of kopiëren naar een andere lijst
- Iedereen met de link kan lijsten bekijken en bewerken
- Statistiekentab: overzicht (KPI-kaarten incl. favoriet gerecht, top 5, weekdagverdeling, categoriegrafieken), alle-producten-detailweergave, alle-gerechten-detailweergave
- "Lang niet gekocht" sectie voor producten ouder dan 14 dagen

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
