"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DEFAULT_AUTH_CALLBACK, getSafeCallBackPath, SIGN_IN_PATH } from "../utils";

export async function signInWithGithub(formData: FormData) {
  const callbackURL = formData.get("callbackURL");

  const redirectTo = getSafeCallBackPath(typeof callbackURL === "string" ? callbackURL: null )

  const result = await auth.api.signInSocial({
    body: {
      provider: "github",
      callbackURL: redirectTo,
    },
    method: "POST",
    headers: await headers(),
  });

  if (result.url) {
    redirect(result.url);
  }
}

export async function getUserSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireAuth(redirectTo = SIGN_IN_PATH) {
  const session = await getUserSession();

  if (!session) {
    redirect(redirectTo);
  }

  return session;
}

export async function requireUnAuth(redirectTo = DEFAULT_AUTH_CALLBACK) {
  const session = await getUserSession();

  if (session) {
    redirect(redirectTo);
  }
}
