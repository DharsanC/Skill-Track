-- =========================================================================
-- Skill Track: Quick Fix for "Database error saving new user"
-- =========================================================================
-- Run this script in your Supabase Project -> SQL Editor -> New Query -> Run
--
-- Why this error occurred:
-- 1. The original trigger used `encode(gen_random_bytes(16), 'hex')` which
--    fails when pgcrypto is located in the `extensions` schema.
-- 2. Security definer functions required explicit search_path configuration.
-- 3. Any transient error in the seeding loop previously blocked auth.users insertion.
--
-- This script fixes the functions and safely isolates seed execution so that
-- new user signups always succeed seamlessly.
-- =========================================================================

-- 1. Update the seed_user_plan function
CREATE OR REPLACE FUNCTION public.seed_user_plan(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
DECLARE
  w RECORD;
  d RECORD;
  p RECORD;
  proj RECORD;
  new_week_id uuid;
  new_day_id uuid;
BEGIN
  -- Insert Skills from template (if template_skills populated)
  INSERT INTO public.skills (user_id, name, category, level, status, notes)
  SELECT target_user_id, name, category, level, 'In Progress', COALESCE(notes, '')
  FROM public.template_skills
  ON CONFLICT DO NOTHING;

  -- Insert Weeks, Days, Problems, Projects
  FOR w IN SELECT * FROM public.template_weeks ORDER BY week_number LOOP
    INSERT INTO public.plan_weeks (user_id, week_number, title, weekly_goal, weekly_outcome)
    VALUES (target_user_id, w.week_number, w.title, w.weekly_goal, w.weekly_outcome)
    ON CONFLICT (user_id, week_number) DO UPDATE SET
      title = EXCLUDED.title,
      weekly_goal = EXCLUDED.weekly_goal,
      weekly_outcome = EXCLUDED.weekly_outcome
    RETURNING id INTO new_week_id;

    IF new_week_id IS NULL THEN
      SELECT id INTO new_week_id FROM public.plan_weeks WHERE user_id = target_user_id AND week_number = w.week_number;
    END IF;

    -- Insert Projects for this week
    FOR proj IN SELECT * FROM public.template_projects WHERE week_number = w.week_number ORDER BY project_number LOOP
      INSERT INTO public.weekly_projects (user_id, week_id, week_number, project_number, title, description)
      VALUES (target_user_id, new_week_id, w.week_number, proj.project_number, proj.title, proj.description)
      ON CONFLICT (user_id, week_number, project_number) DO NOTHING;
    END LOOP;

    -- Insert Days for this week
    FOR d IN SELECT * FROM public.template_days WHERE week_number = w.week_number ORDER BY day_number LOOP
      INSERT INTO public.plan_days (user_id, week_id, week_number, day_number, title, concepts, checklist)
      VALUES (target_user_id, new_week_id, w.week_number, d.day_number, d.title, d.concepts, d.checklist)
      ON CONFLICT (user_id, week_number, day_number) DO UPDATE SET
        title = EXCLUDED.title,
        concepts = EXCLUDED.concepts,
        checklist = EXCLUDED.checklist
      RETURNING id INTO new_day_id;

      IF new_day_id IS NULL THEN
        SELECT id INTO new_day_id FROM public.plan_days WHERE user_id = target_user_id AND week_number = w.week_number AND day_number = d.day_number;
      END IF;

      -- Insert Problems for this day
      FOR p IN SELECT * FROM public.template_problems WHERE week_number = w.week_number AND day_number = d.day_number ORDER BY problem_number LOOP
        INSERT INTO public.problems (user_id, day_id, week_number, day_number, problem_number, title, scenario, complete_when)
        VALUES (target_user_id, new_day_id, w.week_number, d.day_number, p.problem_number, p.title, p.scenario, p.complete_when)
        ON CONFLICT (user_id, week_number, day_number, problem_number) DO NOTHING;
      END LOOP;
    END LOOP;
  END LOOP;

  -- Insert initial draft submission row
  INSERT INTO public.submissions (user_id, status, chosen_skills_note, plan_note)
  VALUES (target_user_id, 'draft', '', '')
  ON CONFLICT (user_id) DO NOTHING;

  -- Create initial default share token (using native PostgreSQL gen_random_uuid)
  INSERT INTO public.share_links (user_id, token, is_revoked)
  VALUES (target_user_id, replace(gen_random_uuid()::text, '-', ''), false)
  ON CONFLICT (token) DO NOTHING;

  -- Log initial activity
  INSERT INTO public.activity_log (user_id, action_type, entity_type, description)
  VALUES (target_user_id, 'created', 'plan', 'Started 12-Week AI Engineer Learning Journey');
END;
$$;

-- 2. Update handle_new_user with error boundary
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
BEGIN
  -- Insert or update user profile
  INSERT INTO public.profiles (id, name, email, start_date)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1), ''),
    COALESCE(NEW.email, ''),
    CURRENT_DATE
  )
  ON CONFLICT (id) DO UPDATE SET
    name = CASE WHEN profiles.name = '' OR profiles.name IS NULL THEN EXCLUDED.name ELSE profiles.name END,
    email = EXCLUDED.email;

  -- Seed initial curriculum data inside a protected exception block
  BEGIN
    PERFORM public.seed_user_plan(NEW.id);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'seed_user_plan encountered an issue for user %: %', NEW.id, SQLERRM;
  END;

  RETURN NEW;
END;
$$;

-- 3. Re-attach trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
