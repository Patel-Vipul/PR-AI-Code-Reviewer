import { getUserSession } from "@/features/auth/actions";
import { getUserInstallationId } from "@/features/gitub/server/installation";
import { getRepoSyncStatuses } from "@/features/repo-sync/server/repo-sync";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const session = await getUserSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const installationId = await getUserInstallationId(session.user.id);

  if (!installationId) {
    return NextResponse.json(
      { error: "GitHub app not connected" },
      { status: 400 },
    );
  }

  let body: { repoFullNames?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const requestedNames = Array.isArray(body.repoFullNames)
    ? body.repoFullNames
    : [];

  if (
    requestedNames.length === 0 ||
    requestedNames.length > 100 ||
    requestedNames.some(
      (name) => typeof name !== "string" || !/^[^/]+\/[^/]+$/.test(name),
    )
  ) {
    return NextResponse.json(
      { error: "Provide between 1 and 100 valid repository names" },
      { status: 400 },
    );
  }

  const repoFullNames = [...new Set(requestedNames as string[])];
  const statuses = await getRepoSyncStatuses(repoFullNames, installationId);
  return NextResponse.json(statuses);
}
