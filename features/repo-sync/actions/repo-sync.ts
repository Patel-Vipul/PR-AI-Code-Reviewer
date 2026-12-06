"use server";

import { redirect } from "next/navigation";
import { DASHBOARD_ROUTES } from "../../dashboard/lib/routes";
import { getUserInstallationId } from "@/features/gitub/server/installation";
import { getUserSession } from "@/features/auth/actions";
import { triggerRepoSync } from "../server/repo-sync";


export async function syncRepoCodebase(repoFullName: string, branch: string){
    const session = await getUserSession();

    if(!session){
        redirect("/sign-in");
    }

    const installationId = await getUserInstallationId(session.user.id);

    if(!installationId){
        redirect(DASHBOARD_ROUTES.github)
    }


    await triggerRepoSync(installationId , repoFullName , branch)
}