import { NextResponse } from "next/server";
import { getServerAppState } from "@/lib/server-state";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await getServerAppState();
  return NextResponse.json({ developmentMode: state.developmentMode });
}
