import { NextRequest, NextResponse } from "next/server";
import {
  checkProfessorRateLimit,
  clearProfessorAttempts,
  recordFailedProfessorAttempt,
  verifyProfessorPassword,
} from "@/lib/professor-auth";
import {
  createProfessorSessionToken,
  PROFESSOR_COOKIE_NAME,
} from "@/lib/professor-session";
import { DEV_MODE_MESSAGE, getServerAppState } from "@/lib/server-state";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

function getClientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "local";
}

export async function POST(request: NextRequest) {
  const state = await getServerAppState();
  if (state.developmentMode) {
    return NextResponse.json(
      { error: DEV_MODE_MESSAGE, developmentMode: true },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const clientKey = getClientKey(request);
  const rate = checkProfessorRateLimit(clientKey);

  if (!rate.allowed) {
    const mins = Math.ceil(rate.retryAfterSeconds / 60);
    return NextResponse.json(
      {
        error: `Too many failed attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let password = "";
  try {
    const body = await request.json();
    password = typeof body?.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!password) {
    return NextResponse.json({ error: "Password is required" }, { status: 400 });
  }

  if (!process.env.PROFESSOR_PASSWORD_HASH && !process.env.PROFESSOR_PASSWORD) {
    return NextResponse.json(
      { error: "Professor password is not configured on the server." },
      { status: 500 }
    );
  }

  const isValid = verifyProfessorPassword(password);
  if (!isValid) {
    recordFailedProfessorAttempt(clientKey);
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  clearProfessorAttempts(clientKey);
  const token = await createProfessorSessionToken();

  const response = NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  response.cookies.set(PROFESSOR_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
  });

  return response;
}
