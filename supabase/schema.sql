-- =========================================================================
-- Skill Track: Database Schema with RLS, Foreign Keys, Triggers, & Templates
-- =========================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -------------------------------------------------------------------------
-- 1. TEMPLATE TABLES (Seed Data from PDF, shared blueprint)
-- -------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS template_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  level text NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS template_weeks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number integer NOT NULL UNIQUE,
  title text NOT NULL,
  weekly_goal text NOT NULL,
  weekly_outcome text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS template_days (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number integer NOT NULL,
  day_number integer NOT NULL,
  title text NOT NULL,
  concepts text NOT NULL,
  checklist jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  UNIQUE(week_number, day_number)
);

CREATE TABLE IF NOT EXISTS template_problems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number integer NOT NULL,
  day_number integer NOT NULL,
  problem_number integer NOT NULL,
  title text NOT NULL,
  scenario text NOT NULL,
  complete_when text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(week_number, day_number, problem_number)
);

CREATE TABLE IF NOT EXISTS template_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number integer NOT NULL,
  project_number integer NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(week_number, project_number)
);

-- -------------------------------------------------------------------------
-- 2. USER TABLES
-- -------------------------------------------------------------------------

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  avatar_url text DEFAULT '',
  goal text NOT NULL DEFAULT 'AI Engineer',
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  mentor_name text DEFAULT '',
  development_mode boolean NOT NULL DEFAULT false,
  active_week integer NOT NULL DEFAULT 1,
  active_day integer NOT NULL DEFAULT 1,
  last_updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- User-owned Weeks
CREATE TABLE IF NOT EXISTS plan_weeks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  week_number integer NOT NULL,
  title text NOT NULL,
  weekly_goal text,
  weekly_outcome text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, week_number)
);

-- User-owned Days
CREATE TABLE IF NOT EXISTS plan_days (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  week_id uuid NOT NULL REFERENCES plan_weeks(id) ON DELETE CASCADE,
  week_number integer NOT NULL,
  day_number integer NOT NULL,
  title text NOT NULL,
  concepts text NOT NULL,
  checklist jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes text NOT NULL DEFAULT '',
  is_completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, week_number, day_number)
);

-- User-owned Problems
CREATE TABLE IF NOT EXISTS problems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  day_id uuid NOT NULL REFERENCES plan_days(id) ON DELETE CASCADE,
  week_number integer NOT NULL,
  day_number integer NOT NULL,
  problem_number integer NOT NULL,
  title text NOT NULL,
  scenario text NOT NULL,
  complete_when text NOT NULL,
  is_solved boolean NOT NULL DEFAULT false,
  solution_notes text NOT NULL DEFAULT '',
  solved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, week_number, day_number, problem_number)
);

-- User-owned Weekly Projects
CREATE TABLE IF NOT EXISTS weekly_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  week_id uuid NOT NULL REFERENCES plan_weeks(id) ON DELETE CASCADE,
  week_number integer NOT NULL,
  project_number integer NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  is_completed boolean NOT NULL DEFAULT false,
  github_url text NOT NULL DEFAULT '',
  deployed_url text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, week_number, project_number)
);

-- User-owned Skills
CREATE TABLE IF NOT EXISTS skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL,
  level text NOT NULL DEFAULT 'Intermediate',
  status text NOT NULL DEFAULT 'In Progress',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Evidence (Problem Solved & Solution)
CREATE TABLE IF NOT EXISTS evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  problem_statement text NOT NULL,
  solution_approach text NOT NULL,
  code_snippet text NOT NULL DEFAULT '',
  external_link text NOT NULL DEFAULT '',
  skill_id uuid REFERENCES skills(id) ON DELETE SET NULL,
  week_number integer,
  day_number integer,
  project_id uuid REFERENCES weekly_projects(id) ON DELETE SET NULL,
  screenshot_url text NOT NULL DEFAULT '',
  date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Submissions
CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted')),
  chosen_skills_note text NOT NULL DEFAULT '',
  plan_note text NOT NULL DEFAULT '',
  submitted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Share Links (Mentor Secret Token)
CREATE TABLE IF NOT EXISTS share_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  is_revoked boolean NOT NULL DEFAULT false,
  expires_at timestamptz,
  last_accessed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Activity Log
CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action_type text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  description text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -------------------------------------------------------------------------
-- 3. INDEXES
-- -------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_plan_weeks_user ON plan_weeks(user_id, week_number);
CREATE INDEX IF NOT EXISTS idx_plan_days_user_week ON plan_days(user_id, week_number, day_number);
CREATE INDEX IF NOT EXISTS idx_problems_user ON problems(user_id, week_number, day_number);
CREATE INDEX IF NOT EXISTS idx_projects_user ON weekly_projects(user_id, week_number);
CREATE INDEX IF NOT EXISTS idx_skills_user ON skills(user_id, category);
CREATE INDEX IF NOT EXISTS idx_evidence_user ON evidence(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_share_links_token ON share_links(token);
CREATE INDEX IF NOT EXISTS idx_activity_log_user ON activity_log(user_id, created_at DESC);

-- -------------------------------------------------------------------------
-- 4. TRIGGERS: auto-update updated_at timestamp
-- -------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER tr_plan_weeks_updated_at BEFORE UPDATE ON plan_weeks FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER tr_plan_days_updated_at BEFORE UPDATE ON plan_days FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER tr_problems_updated_at BEFORE UPDATE ON problems FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER tr_weekly_projects_updated_at BEFORE UPDATE ON weekly_projects FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER tr_skills_updated_at BEFORE UPDATE ON skills FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER tr_evidence_updated_at BEFORE UPDATE ON evidence FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER tr_submissions_updated_at BEFORE UPDATE ON submissions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER tr_share_links_updated_at BEFORE UPDATE ON share_links FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- -------------------------------------------------------------------------
-- 5. FUNCTION: Seed user plan from templates
-- -------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION seed_user_plan(target_user_id uuid)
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
  -- Insert Skills from template
  INSERT INTO skills (user_id, name, category, level, status, notes)
  SELECT target_user_id, name, category, level, 'In Progress', COALESCE(notes, '')
  FROM template_skills
  ON CONFLICT DO NOTHING;

  -- Insert Weeks, Days, Problems, Projects
  FOR w IN SELECT * FROM template_weeks ORDER BY week_number LOOP
    INSERT INTO plan_weeks (user_id, week_number, title, weekly_goal, weekly_outcome)
    VALUES (target_user_id, w.week_number, w.title, w.weekly_goal, w.weekly_outcome)
    ON CONFLICT (user_id, week_number) DO UPDATE SET
      title = EXCLUDED.title,
      weekly_goal = EXCLUDED.weekly_goal,
      weekly_outcome = EXCLUDED.weekly_outcome
    RETURNING id INTO new_week_id;

    IF new_week_id IS NULL THEN
      SELECT id INTO new_week_id FROM plan_weeks WHERE user_id = target_user_id AND week_number = w.week_number;
    END IF;

    -- Insert Projects for this week
    FOR proj IN SELECT * FROM template_projects WHERE week_number = w.week_number ORDER BY project_number LOOP
      INSERT INTO weekly_projects (user_id, week_id, week_number, project_number, title, description)
      VALUES (target_user_id, new_week_id, w.week_number, proj.project_number, proj.title, proj.description)
      ON CONFLICT (user_id, week_number, project_number) DO NOTHING;
    END LOOP;

    -- Insert Days for this week
    FOR d IN SELECT * FROM template_days WHERE week_number = w.week_number ORDER BY day_number LOOP
      INSERT INTO plan_days (user_id, week_id, week_number, day_number, title, concepts, checklist)
      VALUES (target_user_id, new_week_id, w.week_number, d.day_number, d.title, d.concepts, d.checklist)
      ON CONFLICT (user_id, week_number, day_number) DO UPDATE SET
        title = EXCLUDED.title,
        concepts = EXCLUDED.concepts,
        checklist = EXCLUDED.checklist
      RETURNING id INTO new_day_id;

      IF new_day_id IS NULL THEN
        SELECT id INTO new_day_id FROM plan_days WHERE user_id = target_user_id AND week_number = w.week_number AND day_number = d.day_number;
      END IF;

      -- Insert Problems for this day
      FOR p IN SELECT * FROM template_problems WHERE week_number = w.week_number AND day_number = d.day_number ORDER BY problem_number LOOP
        INSERT INTO problems (user_id, day_id, week_number, day_number, problem_number, title, scenario, complete_when)
        VALUES (target_user_id, new_day_id, w.week_number, d.day_number, p.problem_number, p.title, p.scenario, p.complete_when)
        ON CONFLICT (user_id, week_number, day_number, problem_number) DO NOTHING;
      END LOOP;
    END LOOP;
  END LOOP;

  -- Insert initial draft submission row
  INSERT INTO submissions (user_id, status, chosen_skills_note, plan_note)
  VALUES (target_user_id, 'draft', '', '')
  ON CONFLICT (user_id) DO NOTHING;

  -- Create initial default share token (using native gen_random_uuid)
  INSERT INTO share_links (user_id, token, is_revoked)
  VALUES (target_user_id, replace(gen_random_uuid()::text, '-', ''), false)
  ON CONFLICT (token) DO NOTHING;

  -- Log initial activity
  INSERT INTO activity_log (user_id, action_type, entity_type, description)
  VALUES (target_user_id, 'created', 'plan', 'Started 12-Week AI Engineer Learning Journey');
END;
$$;

-- -------------------------------------------------------------------------
-- 6. AUTH TRIGGER: Automatically handle new users
-- -------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
BEGIN
  -- Insert or update user profile
  INSERT INTO profiles (id, name, email, start_date)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1), ''),
    COALESCE(NEW.email, ''),
    CURRENT_DATE
  )
  ON CONFLICT (id) DO UPDATE SET
    name = CASE WHEN profiles.name = '' OR profiles.name IS NULL THEN EXCLUDED.name ELSE profiles.name END,
    email = EXCLUDED.email;

  -- Seed user curriculum safely within an exception block
  -- This guarantees auth signup never fails if template data is empty or seeding encounters an error
  BEGIN
    PERFORM seed_user_plan(NEW.id);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'seed_user_plan failed for user %: %', NEW.id, SQLERRM;
  END;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- -------------------------------------------------------------------------
-- 7. SECURE READ-ONLY MENTOR ACCESS FUNCTION (Server-side token validation)
-- -------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION get_shared_plan_data(share_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
DECLARE
  target_user_id uuid;
  result jsonb;
BEGIN
  -- Validate share link
  SELECT user_id INTO target_user_id
  FROM share_links
  WHERE token = share_token
    AND is_revoked = false
    AND (expires_at IS NULL OR expires_at > now())
  LIMIT 1;

  IF target_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Invalid or expired share link');
  END IF;

  -- Update last accessed timestamp
  UPDATE share_links
  SET last_accessed_at = now()
  WHERE token = share_token;

  -- Aggregate learner data safely
  SELECT jsonb_build_object(
    'profile', (SELECT to_jsonb(p) FROM profiles p WHERE p.id = target_user_id),
    'weeks', (
      SELECT jsonb_agg(
        to_jsonb(w) || jsonb_build_object(
          'projects', (SELECT jsonb_agg(to_jsonb(pr) ORDER BY pr.project_number) FROM weekly_projects pr WHERE pr.week_id = w.id),
          'days', (
            SELECT jsonb_agg(
              to_jsonb(d) || jsonb_build_object(
                'problems', (SELECT jsonb_agg(to_jsonb(prob) ORDER BY prob.problem_number) FROM problems prob WHERE prob.day_id = d.id)
              ) ORDER BY d.day_number
            ) FROM plan_days d WHERE d.week_id = w.id
          )
        ) ORDER BY w.week_number
      ) FROM plan_weeks w WHERE w.user_id = target_user_id
    ),
    'skills', (SELECT jsonb_agg(to_jsonb(s) ORDER BY s.category, s.name) FROM skills s WHERE s.user_id = target_user_id),
    'evidence', (SELECT jsonb_agg(to_jsonb(e) ORDER BY e.date DESC, e.created_at DESC) FROM evidence e WHERE e.user_id = target_user_id),
    'submission', (SELECT to_jsonb(sub) FROM submissions sub WHERE sub.user_id = target_user_id),
    'activities', (SELECT jsonb_agg(to_jsonb(a) ORDER BY a.created_at DESC) FROM (SELECT * FROM activity_log WHERE user_id = target_user_id ORDER BY created_at DESC LIMIT 25) a)
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- -------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- -------------------------------------------------------------------------

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_weeks ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE share_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_weeks ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_skills ENABLE ROW LEVEL SECURITY;

-- Template tables: readable by all authenticated users
CREATE POLICY "Templates readable by authenticated" ON template_weeks FOR SELECT TO authenticated USING (true);
CREATE POLICY "Template days readable by authenticated" ON template_days FOR SELECT TO authenticated USING (true);
CREATE POLICY "Template problems readable by authenticated" ON template_problems FOR SELECT TO authenticated USING (true);
CREATE POLICY "Template projects readable by authenticated" ON template_projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Template skills readable by authenticated" ON template_skills FOR SELECT TO authenticated USING (true);

-- Profiles: learner has full CRUD on own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can delete own profile" ON profiles FOR DELETE TO authenticated USING (auth.uid() = id);

-- Plan Weeks: learner has full CRUD
CREATE POLICY "Users can manage own weeks" ON plan_weeks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Plan Days: learner has full CRUD
CREATE POLICY "Users can manage own days" ON plan_days FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Problems: learner has full CRUD
CREATE POLICY "Users can manage own problems" ON problems FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Weekly Projects: learner has full CRUD
CREATE POLICY "Users can manage own projects" ON weekly_projects FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Skills: learner has full CRUD
CREATE POLICY "Users can manage own skills" ON skills FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Evidence: learner has full CRUD
CREATE POLICY "Users can manage own evidence" ON evidence FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Submissions: learner has full CRUD
CREATE POLICY "Users can manage own submissions" ON submissions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Share Links: learner has full CRUD
CREATE POLICY "Users can manage own share links" ON share_links FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Activity Log: learner has select and insert
CREATE POLICY "Users can view own activity" ON activity_log FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own activity" ON activity_log FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
