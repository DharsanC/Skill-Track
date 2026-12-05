import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { updateServerAppState } from "@/lib/server-state";
import { PROFESSOR_COOKIE_NAME, verifyProfessorSessionToken } from "@/lib/professor-session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export async function POST(request: NextRequest) {
  const profToken = request.cookies.get(PROFESSOR_COOKIE_NAME)?.value;
  if (await verifyProfessorSessionToken(profToken)) {
    return NextResponse.json(
      { error: "Forbidden: Read-only session." },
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

  try {
    const timestamp = new Date().toISOString();
    const next = await updateServerAppState(user.id, { lastUpdatedAt: timestamp });
    return NextResponse.json(
      { lastUpdatedAt: next.lastUpdatedAt },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error(
      "[api/last-updated] Failed to update timestamp:",
      err instanceof Error ? err.message : "unknown error"
    );
    return NextResponse.json(
      { error: "Could not save the update. Please try again." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
