import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getServerAppState, updateServerAppState } from "@/lib/server-state";
import { PROFESSOR_COOKIE_NAME, verifyProfessorSessionToken } from "@/lib/professor-session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export async function GET(request: NextRequest) {
  const profToken = request.cookies.get(PROFESSOR_COOKIE_NAME)?.value;
  if (await verifyProfessorSessionToken(profToken)) {
    return NextResponse.json({ error: "Forbidden: Learner only." }, { status: 403 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const state = await getServerAppState(user.id);
  return NextResponse.json(
    {
      activeWeek: state.activeWeek,
      activeDay: state.activeDay,
      lastUpdatedAt: state.lastUpdatedAt,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  const profToken = request.cookies.get(PROFESSOR_COOKIE_NAME)?.value;
  if (await verifyProfessorSessionToken(profToken)) {
    return NextResponse.json({ error: "Forbidden: Learner only." }, { status: 403 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let week = 1;
  let day = 1;
  try {
    const body = await request.json();
    week = Number(body?.week);
    day = Number(body?.day);
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!Number.isInteger(week) || week < 1 || week > 12 || !Number.isInteger(day) || day < 1 || day > 7) {
    return NextResponse.json({ error: "Week must be 1–12 and Day must be 1–7." }, { status: 400 });
  }

  // Enforce: previous day must be completed before setting a later day
  if (!(week === 1 && day === 1)) {
    const prevWeek = day > 1 ? week : week - 1;
    const prevDay = day > 1 ? day - 1 : 7;

    const { data: prevDayRow, error: prevErr } = await supabase
      .from("plan_days")
      .select("is_completed")
      .eq("user_id", user.id)
      .eq("week_number", prevWeek)
      .eq("day_number", prevDay)
      .maybeSingle();

    if (prevErr || !prevDayRow?.is_completed) {
      return NextResponse.json(
        {
          error: `Complete Week ${prevWeek} Day ${prevDay} before setting Week ${week} Day ${day} as Today's Checklist.`,
        },
        { status: 400 }
      );
    }
  }

  try {
    const timestamp = new Date().toISOString();
    const next = await updateServerAppState(user.id, {
      activeWeek: week,
      activeDay: day,
      lastUpdatedAt: timestamp,
    });

    return NextResponse.json(
      {
        activeWeek: next.activeWeek,
        activeDay: next.activeDay,
        lastUpdatedAt: next.lastUpdatedAt,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error(
      "[api/checklist] Failed to update checklist:",
      err instanceof Error ? err.message : "unknown error"
    );
    return NextResponse.json(
      { error: "Could not save the setting. Please try again." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
