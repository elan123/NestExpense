import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import authConfig from "@/auth.config";

const { auth } = NextAuth(authConfig);

const AUTH_PAGES = new Set(["/", "/sign-in"]);
const PUBLIC_PREFIX = ["/invite/"];

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;
  const path = nextUrl.pathname;

  const isSignedIn = !!session?.user;
  const householdId = session?.user?.householdId ?? null;
  const isInvitePage = PUBLIC_PREFIX.some((p) => path.startsWith(p));

  // Redirect signed-in users away from landing and sign-in pages
  if (isSignedIn && AUTH_PAGES.has(path)) {
    return NextResponse.redirect(
      new URL(householdId ? "/dashboard" : "/onboarding", req.url)
    );
  }

  // Redirect unauthenticated users to sign-in (except invite pages)
  if (!isSignedIn && !AUTH_PAGES.has(path) && !isInvitePage) {
    const url = new URL("/sign-in", req.url);
    url.searchParams.set("callbackUrl", nextUrl.pathname + nextUrl.search);
    return NextResponse.redirect(url);
  }

  // Redirect signed-in users without a household to onboarding
  if (isSignedIn && !householdId && path !== "/onboarding" && !isInvitePage) {
    return NextResponse.redirect(new URL("/onboarding", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
