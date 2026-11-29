import type { NextRequest } from "next/server";
import { handleAuthProxy } from "./features/auth/utils/auth-proxy";


export const config = {
  matcher: ["/sign-in", "/dashboard", "/dashboard/:path*"],
};

export async function proxy(request: NextRequest){
    return handleAuthProxy(request)
}   