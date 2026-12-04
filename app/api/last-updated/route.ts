import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { updateServerAppState } from "@/lib/server-state";
import { PROFESSOR_COOKIE_NAME, verifyProfessorSessionToken } from "@/lib/professor-session";

export async function POST(request: NextRequest) {
  const profToken = request.cookies.get(PROFESSOR_COOKIE_NAME)?.value;
  if (await verifyProfessorSessionToken(profToken)) {
    return NextResponse.json({ error: "Forbidden: Read-only session." }, { status: 403 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const timestamp = new Date().toISOString();
  const next = await updateServerAppState(user.id, { lastUpdatedAt: timestamp });
  return NextResponse.json({ lastUpdatedAt: next.lastUpdatedAt });
}
