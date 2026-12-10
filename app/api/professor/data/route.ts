import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import {
  PROFESSOR_COOKIE_NAME,
  verifyProfessorSessionToken,
} from "@/lib/professor-session";
import { DEV_MODE_MESSAGE, getServerAppState } from "@/lib/server-state";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export async function GET(request: NextRequest) {
  const token = request.cookies.get(PROFESSOR_COOKIE_NAME)?.value;
  const isValid = await verifyProfessorSessionToken(token);

  if (!isValid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: "Supabase service role is not configured on the server." },
      { status: 500 }
    );
  }

  const admin = createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const targetEmail = process.env.PROFESSOR_LEARNER_EMAIL?.trim();
  const profileQuery = targetEmail
    ? admin.from("profiles").select("*").eq("email", targetEmail).maybeSingle()
    : admin.from("profiles").select("*").order("updated_at", { ascending: false }).limit(1).maybeSingle();

  const { data: profile, error: profileErr } = await profileQuery;
  const appState = await getServerAppState(profile?.id);

  if (appState.developmentMode) {
    return NextResponse.json(
      { error: DEV_MODE_MESSAGE, developmentMode: true },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  if (profileErr || !profile) {
    return NextResponse.json({
      isProfessor: true,
      profile: null,
      weeks: [],
      skills: [],
      submission: null,
      activities: [],
      activeWeek: appState.activeWeek,
      activeDay: appState.activeDay,
      lastUpdatedAt: appState.lastUpdatedAt,
    });
  }

  const [weeksRes, skillsRes, subRes, actsRes] = await Promise.all([
    admin
      .from("plan_weeks")
      .select("*, days:plan_days(*, problems(*)), projects:weekly_projects(*)")
      .eq("user_id", profile.id)
      .order("week_number", { ascending: true }),
    admin
      .from("skills")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: true }),
    admin
      .from("submissions")
      .select("*")
      .eq("user_id", profile.id)
      .maybeSingle(),
    admin
      .from("activity_log")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const sortedWeeks = (weeksRes.data || []).map((w: any) => ({
    ...w,
    days: (w.days || [])
      .sort((a: any, b: any) => a.day_number - b.day_number)
      .map((d: any) => ({
        ...d,
        problems: (d.problems || []).sort((a: any, b: any) => a.problem_number - b.problem_number),
      })),
    projects: (w.projects || []).sort((a: any, b: any) => a.project_number - b.project_number),
  }));

  return NextResponse.json(
    {
      isProfessor: true,
      profile,
      weeks: sortedWeeks,
      skills: skillsRes.data || [],
      submission: subRes.data || null,
      activities: actsRes.data || [],
      activeWeek: appState.activeWeek,
      activeDay: appState.activeDay,
      lastUpdatedAt: appState.lastUpdatedAt,
    },
    { headers: NO_STORE_HEADERS }
  );
}
