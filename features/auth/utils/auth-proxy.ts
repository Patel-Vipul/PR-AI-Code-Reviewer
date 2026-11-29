import { type NextRequest, NextResponse } from "next/server";
import { getSafeCallBackPath, SIGN_IN_PATH } from ".";
import { auth } from "@/lib/auth";

function redirectToSignIn(request: NextRequest, pathname: string) {
  const signInURL = new URL(SIGN_IN_PATH, request.url);

  signInURL.searchParams.set(
    "callbackURL",
    `${pathname}${request.nextUrl.search}`,
  );

  return NextResponse.redirect(signInURL);
}

function getPostAuthRedirectPath(request: NextRequest) {
  const callbackURL = request.nextUrl.searchParams.get("callbackURL");
  return getSafeCallBackPath(callbackURL);
}

export async function handleAuthProxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    return NextResponse.next();
  }

  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (pathname === SIGN_IN_PATH) {
    if (session) {
      const redirectPath = getPostAuthRedirectPath(request);
      return NextResponse.redirect(new URL(redirectPath, request.url));
    }
    return NextResponse.next();
  }

  if (!session) {
    return redirectToSignIn(request, pathname);
  }
  return NextResponse.next();
}
