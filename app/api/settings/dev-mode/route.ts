import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getServerAppState, updateServerAppState } from "@/lib/server-state";
import { PROFESSOR_COOKIE_NAME, verifyProfessorSessionToken } from "@/lib/professor-session";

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
  return NextResponse.json({ developmentMode: state.developmentMode });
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

  let developmentMode = false;
  try {
    const body = await request.json();
    if (typeof body?.developmentMode !== "boolean") {
      return NextResponse.json({ error: "Invalid developmentMode value" }, { status: 400 });
    }
    developmentMode = body.developmentMode;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const next = await updateServerAppState(user.id, {
    developmentMode,
    lastUpdatedAt: new Date().toISOString(),
  });

  return NextResponse.json({ developmentMode: next.developmentMode });
}
