import { NextResponse } from "next/server";
import { auth } from "@/lib/(auth)/auth";

export default auth((req) => {
  const isLoggedIn = Boolean(req.auth?.user);
  const role = req.auth?.user?.role;
  const path = req.nextUrl.pathname;

  if (!isLoggedIn) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(loginUrl);
  }

  if (path.startsWith("/seller") && role !== "SELLER") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (path.startsWith("/dashboard") && role !== "BUYER") {
    return NextResponse.redirect(new URL("/seller", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/seller/:path*", "/dashboard/:path*", "/profile"],
};
