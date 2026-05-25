import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const MUTATING_METHODS = ["POST", "PATCH", "PUT", "DELETE"];

function normalizeOrigin(url: string): string {
  const parsed = new URL(url);
  const host = parsed.hostname === "127.0.0.1" ? "localhost" : parsed.hostname;
  return `${parsed.protocol}//${host}${parsed.port ? `:${parsed.port}` : ""}`;
}

export function middleware(request: NextRequest) {
  const method = request.method;
  const pathname = request.nextUrl.pathname;

  if (MUTATING_METHODS.includes(method) && pathname.startsWith("/api/todos")) {
    const origin = request.headers.get("origin");
    const appUrl = process.env.APP_URL || "http://localhost:3000";

    if (origin) {
      const normalizedOrigin = normalizeOrigin(origin);
      const normalizedAllowed = normalizeOrigin(appUrl);

      if (normalizedOrigin !== normalizedAllowed) {
        return NextResponse.json(
          { error: { code: "FORBIDDEN", message: "Invalid origin" } },
          { status: 403 }
        );
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/api/todos/:path*",
};
