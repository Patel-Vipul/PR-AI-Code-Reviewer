import { NextRequest } from "next/server";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { getUserSession } from "@/features/auth/actions";
import { redirect } from "next/navigation";
import { saveInstallation } from "@/features/gitub/server/installation";


function buildSignInCallbackURL(installationId : string | null): string {
    if(installationId){
        return `api/github/callback?installation_id=${installationId}`
    }
    return DASHBOARD_ROUTES.github
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const installationId = searchParams.get("installation_id")

  const session = await getUserSession();

  if(!session){
    const callbackURL = buildSignInCallbackURL(installationId);
    redirect(`/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`)
  }

  if(installationId){
    await saveInstallation(session.user.id, Number(installationId))
  }

  redirect(DASHBOARD_ROUTES.github)

}
