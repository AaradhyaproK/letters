import { NextRequest, NextResponse } from "next/server";

const INDEXABLE_DEMO_SLUGS = new Set([
  "/s/demo-proposal",
  "/s/demo-birthday",
  "/s/demo-timeline",
  "/s/demo-reasons",
  "/s/demo-gallery",
  "/s/demo-wedding",
  "/s/demo-gateway",
  "/s/demo-kedarnath",
  "/s/demo-ram-mandir",
  "/s/demo-quiz",
  "/s/demo-scratch",
  "/s/demo-wheel",
  "/s/demo-likely",
  "/s/demo-wrapped",
]);

function shouldNoIndex(pathname: string): boolean {
  if (
    pathname === "/manage" ||
    pathname.startsWith("/manage/") ||
    pathname === "/create" ||
    pathname.startsWith("/create/") ||
    pathname === "/delete" ||
    pathname.startsWith("/delete/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    return true;
  }

  if (pathname.startsWith("/s/")) {
    const normalized = pathname.replace(/\/+$/, "");
    return !INDEXABLE_DEMO_SLUGS.has(normalized);
  }

  return false;
}

export function middleware(req: NextRequest) {
  const host = req.headers.get("host")?.split(":")[0].toLowerCase() || "";

  // 301 redirect apex lovelink.in -> https://www.lovelink.in preserving path & query
  if (host === "lovelink.in") {
    const url = req.nextUrl.clone();
    url.protocol = "https";
    url.hostname = "www.lovelink.in";
    url.port = "";
    return NextResponse.redirect(url, 301);
  }

  const res = NextResponse.next();
  if (shouldNoIndex(req.nextUrl.pathname)) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|favicon-love.gif|images/|audio/|google.*\\.html).*)",
  ],
};
