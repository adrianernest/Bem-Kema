-- Post-migration integrity constraints that Drizzle DDL does not emit directly.
-- Run after `npm run db:push` or append to your generated SQL migration.

CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 1. Anti-bentrok kalender ormawa di level database (kebal race condition)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ormawa_events_no_venue_overlap'
  ) THEN
    ALTER TABLE ormawa_events
      ADD CONSTRAINT ormawa_events_no_venue_overlap
      EXCLUDE USING gist (
        venue_id WITH =,
        tstzrange(start_at, end_at, '[)') WITH &&
      )
      WHERE (venue_id IS NOT NULL AND status <> 'cancelled');
  END IF;
END $$;

-- 2. Pencegahan circular reference pada org_units.parent_id
CREATE OR REPLACE FUNCTION prevent_org_unit_cycle()
RETURNS TRIGGER AS $$
DECLARE
  has_cycle BOOLEAN;
BEGIN
  IF NEW.parent_id IS NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.parent_id = NEW.id THEN
    RAISE EXCEPTION 'org_units cycle detected: unit cannot be its own parent (%)', NEW.id
      USING ERRCODE = '23514';
  END IF;

  WITH RECURSIVE ancestors AS (
    SELECT id, parent_id
    FROM org_units
    WHERE id = NEW.parent_id
    UNION ALL
    SELECT ou.id, ou.parent_id
    FROM org_units ou
    INNER JOIN ancestors a ON ou.id = a.parent_id
  )
  SELECT EXISTS (SELECT 1 FROM ancestors WHERE id = NEW.id) INTO has_cycle;

  IF has_cycle THEN
    RAISE EXCEPTION 'org_units cycle detected involving unit %', NEW.id
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_org_unit_cycle ON org_units;
CREATE TRIGGER trg_prevent_org_unit_cycle
  BEFORE INSERT OR UPDATE OF parent_id ON org_units
  FOR EACH ROW
  EXECUTE FUNCTION prevent_org_unit_cycle();

-- 3. Auto-update updated_at pada tabel mutable
CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'cabinets',
    'feature_modules',
    'users',
    'pages',
    'advocacy_tickets',
    'ormawa_events',
    'clinic_submissions',
    'budget_bottlenecks',
    'policy_briefs',
    'roadmap_items',
    'kpis'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION touch_updated_at();',
      tbl, tbl
    );
  END LOOP;
END $$;
