import { getUserSession } from "@/features/auth/actions";
import { getUserInstallationId } from "@/features/gitub/server/installation";
import { NextResponse } from "next/server";
import { getInstallationReposPage } from "../../../../features/gitub/server/repo";
import { getRepoSyncStatuses } from "@/features/repo-sync/server/repo-sync";

export async function GET(request: Request) {
  const session = await getUserSession();

  if (!session) {
    return NextResponse.json(
      {
        error: "Unauthorized",
      },
      {
        status: 401,
      },
    );
  }

  const installationId = await getUserInstallationId(session.user.id);

  if (!installationId) {
    return NextResponse.json(
      {
        error: "Github app not connected",
      },
      {
        status: 400,
      },
    );
  }

  const { searchParams } = new URL(request.url);


  const page: number = Math.max(1, Number(searchParams.get("page") ?? 1));

  const data = await getInstallationReposPage(installationId, page)

  const repoFullNames = data.repos.map(repo => repo.fullName)

  const syncStatuses = await getRepoSyncStatuses(repoFullNames, installationId)

  const repos = data.repos.map(repo => ({
    ...repo,
    syncStatus : syncStatuses[repo.fullName] ?? null
  }))

  return NextResponse.json({
    ...data,
    repos
  })

}
