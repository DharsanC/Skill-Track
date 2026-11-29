export type SkillLevel = 'Beginner' | 'Intermediate' | 'Proficient' | 'Advanced' | 'Mastered';
export type SkillStatus = 'Not Started' | 'In Progress' | 'Completed';
export type SubmissionStatus = 'draft' | 'submitted';

export interface Profile {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  goal: string;
  start_date: string;
  mentor_name?: string;
  created_at: string;
  updated_at: string;
}

export interface PlanWeek {
  id: string;
  user_id: string;
  week_number: number;
  title: string;
  weekly_goal: string;
  weekly_outcome: string;
  created_at: string;
  updated_at: string;
  days?: PlanDay[];
  projects?: WeeklyProject[];
}

export interface PlanDay {
  id: string;
  user_id: string;
  week_id: string;
  week_number: number;
  day_number: number;
  title: string;
  concepts: string;
  checklist: string[];
  notes: string;
  is_completed: boolean;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
  problems?: Problem[];
}

export interface Problem {
  id: string;
  user_id: string;
  day_id: string;
  week_number: number;
  day_number: number;
  problem_number: number;
  title: string;
  scenario: string;
  complete_when: string;
  is_solved: boolean;
  solution_notes: string;
  solved_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface WeeklyProject {
  id: string;
  user_id: string;
  week_id: string;
  week_number: number;
  project_number: number;
  title: string;
  description: string;
  is_completed: boolean;
  github_url: string;
  deployed_url: string;
  notes: string;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  user_id: string;
  name: string;
  category: string;
  level: SkillLevel;
  status: SkillStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface EvidenceItem {
  id: string;
  user_id: string;
  title: string;
  problem_statement: string;
  solution_approach: string;
  code_snippet: string;
  external_link: string;
  skill_id?: string | null;
  week_number?: number | null;
  day_number?: number | null;
  project_id?: string | null;
  screenshot_url?: string;
  date: string;
  created_at: string;
  updated_at: string;
  skill_name?: string;
}

export interface Submission {
  id: string;
  user_id: string;
  status: SubmissionStatus;
  chosen_skills_note: string;
  plan_note: string;
  submitted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShareLink {
  id: string;
  user_id: string;
  token: string;
  is_revoked: boolean;
  expires_at?: string | null;
  last_accessed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityLogItem {
  id: string;
  user_id: string;
  action_type: string;
  entity_type: string;
  entity_id?: string;
  description: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface SharedPlanData {
  profile: Profile;
  weeks: PlanWeek[];
  skills: Skill[];
  evidence: EvidenceItem[];
  submission: Submission;
  activities: ActivityLogItem[];
  error?: string;
}
