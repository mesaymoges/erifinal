import { pgTable, serial, text, integer, boolean, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const databaseFunctionSQL = `
CREATE OR REPLACE FUNCTION top_experts_by_publications(limit_param integer DEFAULT 5)
RETURNS TABLE(
  field text,
  author_id text,
  display_name text,
  publications integer
) AS $$
BEGIN
  RETURN QUERY
  WITH field_concepts AS (
    SELECT DISTINCT
      w.openalex_id as work_id,
      c->>'display_name' as field_name
    FROM works w
    CROSS JOIN jsonb_array_elements(w.concepts) as c
    WHERE (c->>'level')::int <= 1
      AND c->>'display_name' IS NOT NULL
  ),
  author_field_counts AS (
    SELECT 
      fc.field_name,
      a.author_id,
      COUNT(DISTINCT fc.work_id) as publication_count
    FROM field_concepts fc
    JOIN authorships a ON fc.work_id = a.work_id
    WHERE a.author_id IS NOT NULL
    GROUP BY fc.field_name, a.author_id
  ),
  top_per_field AS (
    SELECT DISTINCT ON (afc.field_name)
      afc.field_name,
      afc.author_id,
      afc.publication_count
    FROM author_field_counts afc
    ORDER BY afc.field_name, afc.publication_count DESC, afc.author_id ASC
  )
  SELECT 
    tpf.field_name::text as field,
    tpf.author_id::text,
    NULL::text as display_name,
    tpf.publication_count::integer as publications
  FROM top_per_field tpf
  ORDER BY tpf.publication_count DESC
  LIMIT GREATEST(1, COALESCE(limit_param, 5));
END;
$$ LANGUAGE plpgsql;
`;

export const weeklySnapshots = pgTable('weekly_snapshots', {
  id: serial('id').primaryKey(),
  weekStartDate: text('week_start_date').notNull().unique(),
  weekEndDate: text('week_end_date').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const weeklyFeaturedWorks = pgTable('weekly_featured_works', {
  id: serial('id').primaryKey(),
  snapshotId: integer('snapshot_id').references(() => weeklySnapshots.id).notNull(),
  openalexId: text('openalex_id').notNull(),
  title: text('title').notNull(),
  publicationDate: text('publication_date'),
  hostVenue: text('host_venue'),
  isOa: boolean('is_oa'),
  coverUrl: text('cover_url'),
  institutionName: text('institution_name'),
  institutionId: text('institution_id'),
  position: integer('position').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const weeklyFeaturedAuthors = pgTable('weekly_featured_authors', {
  id: serial('id').primaryKey(),
  snapshotId: integer('snapshot_id').references(() => weeklySnapshots.id).notNull(),
  openalexId: text('openalex_id').notNull(),
  name: text('name').notNull(),
  institutionName: text('institution_name'),
  institutionId: text('institution_id'),
  countryCode: text('country_code'),
  position: integer('position').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const weeklyTopExperts = pgTable('weekly_top_experts', {
  id: serial('id').primaryKey(),
  snapshotId: integer('snapshot_id').references(() => weeklySnapshots.id).notNull(),
  authorOpenalexId: text('author_openalex_id').notNull(),
  authorName: text('author_name').notNull(),
  publicationsCount: integer('publications_count').notNull(),
  institutionName: text('institution_name'),
  institutionId: text('institution_id'),
  position: integer('position').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Core research data tables
export const works = pgTable('works', {
  id: serial('id').primaryKey(),
  openalexId: text('openalex_id').notNull().unique(),
  title: text('title').notNull(),
  publicationDate: text('publication_date'),
  citationsCount: integer('citations_count').default(0),
  venueId: text('venue_id'),
  concepts: jsonb('concepts'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const authors = pgTable('authors', {
  id: serial('id').primaryKey(),
  openalexId: text('openalex_id').notNull().unique(),
  name: text('name').notNull(),
  lastKnownInstitutionId: integer('last_known_institution_id').references(() => institutions.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const institutions = pgTable('institutions', {
  id: serial('id').primaryKey(),
  openalexId: text('openalex_id').notNull().unique(),
  name: text('name').notNull(),
  countryCode: text('country_code'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const venues = pgTable('venues', {
  id: serial('id').primaryKey(),
  openalexId: text('openalex_id').notNull().unique(),
  displayName: text('display_name').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const worksAuthors = pgTable('works_authors', {
  id: serial('id').primaryKey(),
  workId: integer('work_id').references(() => works.id).notNull(),
  authorId: integer('author_id').references(() => authors.id).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const authorInstitutions = pgTable('author_institutions', {
  id: serial('id').primaryKey(),
  authorId: integer('author_id').references(() => authors.id).notNull(),
  institutionId: integer('institution_id').references(() => institutions.id).notNull(),
  startDate: text('start_date'),
  endDate: text('end_date'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Caching tables for rankings
export const expertsAllTime = pgTable('experts_all_time', {
  id: serial('id').primaryKey(),
  authorId: integer('author_id').notNull(),
  openalexId: text('openalex_id').notNull(),
  authorName: text('author_name').notNull(),
  totalPublications: integer('total_publications').default(0),
  totalCitations: integer('total_citations').default(0),
  institutionId: text('institution_id'),
  institutionName: text('institution_name'),
  institutionCountryCode: text('institution_country_code'),
  primaryField: text('primary_field'),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const allTimeJournalCounts = pgTable('all_time_journal_counts', {
  id: serial('id').primaryKey(),
  journalId: text('journal_id').notNull().unique(),
  journalName: text('journal_name').notNull(),
  publicationCount: integer('publication_count').default(0),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const weeklyJournalCounts = pgTable('weekly_journal_counts', {
  id: serial('id').primaryKey(),
  weekStart: text('week_start').notNull(),
  weekEnd: text('week_end').notNull(),
  journalId: text('journal_id').notNull(),
  journalName: text('journal_name').notNull(),
  publicationCount: integer('publication_count').default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const subscriptionEmails = pgTable('subscription_emails', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  confirmedAt: timestamp('confirmed_at'),
  source: text('source').notNull().default('website'),
});