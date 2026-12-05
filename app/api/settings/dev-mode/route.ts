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
    return NextResponse.json(
      { error: "Forbidden: Learner only." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const state = await getServerAppState(user.id);
  return NextResponse.json(
    { developmentMode: state.developmentMode },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  const profToken = request.cookies.get(PROFESSOR_COOKIE_NAME)?.value;
  if (await verifyProfessorSessionToken(profToken)) {
    return NextResponse.json(
      { error: "Forbidden: Learner only." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  let developmentMode = false;
  try {
    const body = await request.json();
    if (typeof body?.developmentMode !== "boolean") {
      return NextResponse.json(
        { error: "Invalid request." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    developmentMode = body.developmentMode;
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const next = await updateServerAppState(user.id, {
      developmentMode,
      lastUpdatedAt: new Date().toISOString(),
    });

    return NextResponse.json(
      { developmentMode: next.developmentMode },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error(
      "[api/settings/dev-mode] Failed to update setting:",
      err instanceof Error ? err.message : "unknown error"
    );
    return NextResponse.json(
      { error: "Could not save the setting. Please try again." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
