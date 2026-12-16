# AI Inventory Search

Search a school district’s device inventory in plain English. A staff member can narrow a search by school, device model and purchase year in a single question.

**Next.js · TypeScript · Anthropic · Vercel AI SDK · Zod · Prisma · PostgreSQL**

## Try a search

> Show me iPad devices at Lincoln Elementary purchased from 2022 through 2024.

The [sample inventory](prisma/seed.ts) includes two iPads at Lincoln Elementary. The date range rules out the one purchased in 2021.

| Asset tag | Device | Location | Purchased |
| --- | --- | --- | --- |
| IP-3004 | iPad 10th Gen | Lincoln Elementary | 2024 |

This is the expected match for the filters below. The web app displays the matching records as JSON.

## How the search works

```mermaid
flowchart TD
    A[Search form] -->|Question| B[Next.js API route]
    B -->|Extract filters| C[Claude Haiku 4.5]
    C -->|Structured output| D[Zod schema]
    D -->|Validated fields| E[Prisma query]
    E --> F[(PostgreSQL)]
    F -->|Matching devices| B
    B -->|JSON| A
```

The [API route](app/api/ai-search/route.ts) sends the question to Claude. The model supplies four nullable fields, and the application decides how to query the database. For the example above, the expected filters are

```json
{
  "model": "iPad",
  "location": "Lincoln Elementary",
  "yearMin": 2022,
  "yearMax": 2024
}
```

Prisma combines case-insensitive substring matches for model and location with inclusive year bounds. The model never needs the inventory rows to interpret the question.

**Current limits** — A question with no recognized filters can return every record. A count question still returns a list. Use sample data for demos, and keep identifying information out of prompts.

## Run locally

Use Node.js 22.12+ or 24, npm, an empty development PostgreSQL database and an Anthropic API key. Live searches make billable model calls.

1. Run `npm ci` at the repository root.
2. Create a local `.env` file with your own values. Keep it out of Git.

   ```dotenv
   DATABASE_URL="postgresql://user:password@localhost:5432/inventory_demo"
   ANTHROPIC_API_KEY="your-api-key"
   ```

3. Generate the database client, apply the migration and load the 15 sample devices. Run the seed command once per empty database because the asset tags are unique.

   ```sh
   npx prisma generate
   npx prisma migrate deploy
   npx tsx --env-file=.env prisma/seed.ts
   npm run dev
   ```

4. Open [localhost:3000](http://localhost:3000) and enter the example question.

## Explore the code

[Search form](app/page.tsx) · [Filter extraction and query](app/api/ai-search/route.ts) · [Device schema](prisma/schema.prisma) · [Sample data](prisma/seed.ts)
