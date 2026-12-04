-- Migration: Add Development Mode, Today's Checklist pointer, and Last Updated timestamp to profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS development_mode boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS active_week integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS active_day integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS last_updated_at timestamptz NOT NULL DEFAULT now();
