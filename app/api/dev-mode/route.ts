import { NextResponse } from "next/server";
import { getServerAppState } from "@/lib/server-state";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export async function GET() {
  const state = await getServerAppState();
  return NextResponse.json(
    { developmentMode: state.developmentMode },
    { headers: NO_STORE_HEADERS }
  );
}
