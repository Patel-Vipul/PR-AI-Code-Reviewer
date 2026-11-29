export const SIGN_IN_PATH = "/sign-in";
export const DEFAULT_AUTH_CALLBACK = "/dashboard";

export function getSafeCallBackPath(
  callBackURL: string | undefined | null,
): string {
  if (callBackURL?.startsWith("/") && !callBackURL.startsWith("//")) {
    return callBackURL;
  }

  return DEFAULT_AUTH_CALLBACK;
}
