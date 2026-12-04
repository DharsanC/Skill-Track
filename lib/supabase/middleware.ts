import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  PROFESSOR_COOKIE_NAME,
  verifyProfessorSessionToken,
} from "@/lib/professor-session";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;
  const isStatic =
    pathname.startsWith("/_next") || pathname.includes(".");

  if (isStatic) {
    return supabaseResponse;
  }

  const profCookie = request.cookies.get(PROFESSOR_COOKIE_NAME)?.value;
  const isProfessor = await verifyProfessorSessionToken(profCookie);

  if (isProfessor) {
    const isAllowedMutation =
      pathname === "/api/professor/logout" || pathname === "/api/professor/login";

    if (
      request.method !== "GET" &&
      request.method !== "HEAD" &&
      request.method !== "OPTIONS" &&
      !isAllowedMutation
    ) {
      return NextResponse.json(
        { error: "Forbidden: Professor session is read-only." },
        { status: 403 }
      );
    }

    if (
      pathname.startsWith("/skills") ||
      pathname.startsWith("/profile") ||
      pathname.startsWith("/settings") ||
      pathname.startsWith("/api/settings")
    ) {
      const accept = request.headers.get("accept") || "";
      if (accept.includes("application/json")) {
        return NextResponse.json(
          { error: "Forbidden: Not accessible in Professor view." },
          { status: 403 }
        );
      }
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith("/login")) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("placeholder")) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthRoute = pathname.startsWith("/login");
  const isShareRoute = pathname.startsWith("/share");
  const isApiRoute = pathname.startsWith("/api");

  if (!user && !isAuthRoute && !isShareRoute && !isApiRoute && pathname !== "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user && isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
