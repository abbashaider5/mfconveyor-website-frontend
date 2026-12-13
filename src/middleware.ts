import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE, previewToken } from "@/lib/preview-access";
import { safeNext } from "@/lib/safe-next";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const unlocked = request.cookies.get(PREVIEW_COOKIE)?.value === (await previewToken());

  if (
    pathname.startsWith("/api/access") ||
    pathname.startsWith("/api/chat") ||
    pathname.startsWith("/api/lead")
  ) {
    return NextResponse.next();
  }

  if (pathname === "/coming-soon") {
    if (!unlocked) return NextResponse.next();
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (unlocked) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/coming-soon";
  const next = safeNext(`${pathname}${request.nextUrl.search}`);
  url.search = next === "/" ? "" : `?next=${encodeURIComponent(next)}`;
  const redirect = NextResponse.redirect(url);
  redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
  return redirect;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon(?:\\?|$)|robots.txt|sitemap.xml|.*\\..*).*)",
  ],
};
