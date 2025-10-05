-- ERI: Work media cache table and story cover column
-- Safe to run multiple times

BEGIN;

CREATE TABLE IF NOT EXISTS work_media (
  work_id TEXT PRIMARY KEY REFERENCES works(openalex_id) ON DELETE CASCADE,
  cover_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE stories ADD COLUMN IF NOT EXISTS cover_url TEXT;
CREATE INDEX IF NOT EXISTS idx_stories_published ON stories(status, is_featured);

COMMIT;

-- After running this migration, create a public Storage bucket named "covers"
-- in Supabase (Dashboard → Storage → New bucket → name: covers, Public: enabled).