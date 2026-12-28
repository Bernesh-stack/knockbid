import { NextResponse } from "next/server";
import { auth } from "@/lib/(auth)/auth";

export default auth((req) => {
  const isLoggedIn = Boolean(req.auth?.user);
  const path = req.nextUrl.pathname;

  if (!isLoggedIn) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(loginUrl);
  }

  // Single account supports both buying and selling.
  // Ownership is enforced server-side per resource (e.g., getOwnedProduct).
  return NextResponse.next();
});

export const config = {
  matcher: ["/seller/:path*", "/dashboard/:path*", "/profile"],
};
