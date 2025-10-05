-- Create helper RPC to aggregate top-level concept counts
-- Safe to run multiple times
create or replace function public.by_field(limit integer)
returns table(field text, count bigint)
language sql
stable
as $$
  select (c->>'display_name') as field, count(*)::bigint as count
  from works w
  cross join lateral jsonb_array_elements(w.concepts) c
  where (c->>'level')::int <= 1
  group by field
  order by count desc
  limit greatest(1, coalesce(limit, 30));
$$;

-- Helpful indexes for analytics
create index if not exists idx_works_pubyear on works(publication_year);
create index if not exists idx_works_concepts_gin on works using gin (concepts);