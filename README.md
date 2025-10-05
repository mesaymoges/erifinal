# Ethiopian Research Index Platform

## Live Analytics API (server-only)
All routes are Next.js Route Handlers under `src/app/api/*` and execute read-only queries against Supabase Postgres using the service role on the server. Do not call these from the client directly.

Base: /

- GET /api/analytics/summary → Totals
  - Response: `{ works_count: number, institutions_count: number, authorships_count: number, latest_pubdate: string | null }`
  - SQL:
    ```sql
    SELECT
      (SELECT COUNT(*) FROM works)                AS works_count,
      (SELECT COUNT(*) FROM institutions)         AS institutions_count,
      (SELECT COUNT(*) FROM authorships)          AS authorships_count,
      (SELECT MAX(publication_date) FROM works)   AS latest_pubdate;
    ```

- GET /api/analytics/by-year → Array<{ year: number, count: number }>
  - Query params: none
  - SQL:
    ```sql
    SELECT publication_year AS year, COUNT(*) AS count
    FROM works
    WHERE publication_year IS NOT NULL
    GROUP BY publication_year
    ORDER BY publication_year;
    ```

- GET /api/analytics/by-institution?limit=50&window=all|7d|24m&mode=raw|fractional
  - Default: `limit=50&window=all&mode=raw`
  - raw overall (implemented):
    ```sql
    SELECT au.institution_id AS id, i.display_name AS name, COUNT(DISTINCT au.work_id) AS count
    FROM authorships au
    JOIN institutions i ON i.id = au.institution_id
    GROUP BY au.institution_id, i.display_name
    ORDER BY count DESC
    LIMIT :limit;
    ```
  - fractional 7d (implemented via `university_weekly_rank` view): returns `{ id, name, count }[]` where `count = fractional_works_7d`

- GET /api/analytics/by-field?limit=30 → Array<{ field: string, count: number }>
  - Default: `limit=30`
  - Uses an RPC `by_field(limit int)` if available. Suggested SQL for the RPC:
    ```sql
    SELECT (c->>'display_name') AS field, COUNT(*) AS count
    FROM works w
    CROSS JOIN LATERAL jsonb_array_elements(w.concepts) c
    WHERE (c->>'level')::int <= 1
    GROUP BY field
    ORDER BY count DESC
    LIMIT limit;
    ```

- GET /api/weekly-feed → Weekly featured works
  - Response columns: `openalex_id, title, abstract_text, publication_date, host_venue, is_oa, cited_by_count`
  - SQL:
    ```sql
    SELECT openalex_id, title, abstract_text, publication_date, host_venue, is_oa, cited_by_count
    FROM weekly_feed
    ORDER BY publication_date DESC, cited_by_count DESC
    LIMIT 24;
    ```

- GET /api/authors/top?limit=100 → Featured authors
  - Default: `limit=100`
  - Response columns: `author_id, display_name, fractional_works, weighted_citations, composite_score`
  - Data source: `author_rankings` view ordered by `composite_score` desc

- GET /api/universities/weekly → University weekly rank (fractional counts, last 7 days)
  - Response columns: `institution_id, display_name, fractional_works_7d, raw_works_7d, weekly_rank`
  - Data source: `university_weekly_rank` view

- GET /api/works/[id] → Single work
  - Path param: `[id]` is the URL-encoded OpenAlex id (full URL)
  - Response columns: `openalex_id, title, abstract_text, publication_year, publication_date, host_venue, is_oa, cited_by_count, concepts`

## Dashboard wiring
- `/dashboard` is now a server component that fetches:
  - `/api/analytics/summary`
  - `/api/analytics/by-year`
  - `/api/analytics/by-institution?mode=fractional&window=7d&limit=50`
  - `/api/analytics/by-field?limit=30`
- Includes inline loading/empty/error states per section.

## Covers
- Use `/api/cover/[openalex_id]` (16:9). First request generates/caches via Gemini and Supabase Storage bucket `covers`, then serves cached URL.

## Performance notes
- Indexes recommended for analytics:
  ```sql
  CREATE INDEX IF NOT EXISTS idx_works_pubyear ON works(publication_year);
  CREATE INDEX IF NOT EXISTS idx_works_concepts_gin ON works USING GIN (concepts);
  ```

## Env
- Server-side only:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE` (never exposed to client)

## Collaborations (ET–ET and ET–International)

Server-only APIs (Supabase service role via `createSupabaseServer`) powering the new Collaborations page.

Revalidation: 6h per route.

Endpoints
- GET /api/collab/pairs
  - Query: `category` ('ET-ET' | 'ET-INT', default 'ET-ET'), `sort` ('strength' | 'jaccard' | 'cosine' | 'raw', default 'strength'), `limit` (1–200, default 50), `offset` (>=0, default 0), `window` ('24m' | '30d', default '24m'; currently both map to `public.university_pair_rank_24m`).
  - Sort mapping: strength → strength_frac_recency, jaccard → jaccard, cosine → cosine, raw → coauthored_works_raw.
  - Response: `{ items: PairRow[], total?: number }`.

- GET /api/collab/pairs/month
  - Query: `inst_a` (OpenAlex institution URL), `inst_b` (OpenAlex institution URL), `months` (1–36, default 12)
  - Response: `{ series: { month: 'YYYY-MM-01', frac_works: number, raw: number }[] }` from `public.university_pair_month`.

- GET /api/collab/top-movers
  - Query: `category` ('ET-ET' | 'ET-INT', default 'ET-ET'), `lookback_months` (2–6, default 2), `limit` (1–50, default 10)
  - Computes delta between the last two complete months per pair using `public.university_pair_month`.
  - Response: `{ items: { inst_a, inst_b, inst_a_name, inst_b_name, delta, pct, curr, prev }[] }`.

UI
- Page: `/collaborations` (server component wrapper) with client table and per-row sparkline.
  - Tabs: ET–ET (default), Ethiopia–International
  - Controls: Sort (Strength, Jaccard, Cosine, Raw), Window (24m active; 30d disabled), Search (client-side filter)
  - Table columns: Rank, Institution A/B (with flags), Strength, Jaccard, Cosine, Raw, Trend (sparkline)
  - Hero: "Collaboration of the Month" from `/api/collab/top-movers?limit=1&category=<tab>`
- Home widget: "Top Collaboration (24m)" tile under Rankings linking to `/collaborations`.

Caching & Performance
- API routes: ISR 6h (tunable via env if desired)
- UI data fetching: SWR with 20 min refresh; sparklines load only when rows are in view to avoid N+1 overhead

Data Sources (Supabase Views)
- `public.university_pair_rank_24m` (read-only)
- `public.university_pair_month` (read-only)

Notes
- If view column names differ in your Supabase, update the SELECT lists in the API routes accordingly.
- All Supabase access is server-side (no client keys).