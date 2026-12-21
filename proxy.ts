import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Page-level gate only. Every API handler checks the session again itself.
export default auth((request) => {
  const isLogin = request.nextUrl.pathname === "/login";
  if (!request.auth && !isLogin) {
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }
  if (request.auth && isLogin) {
    return NextResponse.redirect(new URL("/study/n5", request.nextUrl));
  }
});

export const config = {
  matcher: ["/((?!api/|_next/|favicon.ico).*)"],
};
