-- Migration: Ensure profiles columns exist and create global persistent app_settings table
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS development_mode boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS active_week integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS active_day integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS last_updated_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE IF NOT EXISTS app_settings (
  id text PRIMARY KEY DEFAULT 'global',
  development_mode boolean NOT NULL DEFAULT false,
  active_week integer NOT NULL DEFAULT 1,
  active_day integer NOT NULL DEFAULT 1,
  last_updated_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable Row Level Security with no public/anon policies.
-- Accessed only from server-side code using SUPABASE_SERVICE_ROLE_KEY.
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Seed the global row safely from the most recently updated profile (if any)
INSERT INTO app_settings (id, development_mode, active_week, active_day, last_updated_at, updated_at)
SELECT
  'global',
  COALESCE(p.development_mode, false),
  COALESCE(p.active_week, 1),
  COALESCE(p.active_day, 1),
  COALESCE(p.last_updated_at, now()),
  now()
FROM profiles p
ORDER BY COALESCE(p.last_updated_at, p.updated_at) DESC
LIMIT 1
ON CONFLICT (id) DO NOTHING;

-- Ensure a default global row exists even if profiles is empty
INSERT INTO app_settings (id, development_mode, active_week, active_day, last_updated_at, updated_at)
VALUES ('global', false, 1, 1, now(), now())
ON CONFLICT (id) DO NOTHING;

