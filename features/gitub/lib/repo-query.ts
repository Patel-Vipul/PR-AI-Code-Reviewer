import { DashboardRepo } from "@/features/dashboard/lib/types";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type { RepoSyncStatus } from "@/features/repo-sync/types";


type GithubReposPage = {
    repos: DashboardRepo[];
    totalCount: number;
    page: number;
    hasMore: boolean;
};


export const githubRepoKeys = {
    all: ["github", "repos"] as const,
};

const REPO_SYNC_POLL_INTERVAL = 2_000;

export function githubRepoSyncStatusesQuery(repoFullNames: string[]) {
    return queryOptions({
        queryKey: [...githubRepoKeys.all, "sync-status", ...repoFullNames],
        queryFn: async () => {
            const response = await fetch("/api/github/repos/sync-status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ repoFullNames }),
            });
            if (!response.ok) {
                throw new Error("Failed to load repository sync statuses");
            }

            return (await response.json()) as Record<string, RepoSyncStatus>;
        },
        enabled: repoFullNames.length > 0,
        refetchInterval: (query) => {
            const statuses = query.state.data;
            const hasActiveSync = repoFullNames.some((repoFullName) => {
                const status = statuses?.[repoFullName];
                return status === "pending" || status === "syncing";
            });

            return hasActiveSync ? REPO_SYNC_POLL_INTERVAL : false;
        },
    });
}

const REPOS_STALE_TIME = 10 * 60 * 1000; // 10 minutes


export const githubReposInfiniteQuery = infiniteQueryOptions({
    queryKey: [...githubRepoKeys.all, "list"],
    queryFn: async ({ pageParam }) => {
        const response = await fetch(`/api/github/repos?page=${pageParam}`);

        if (!response.ok) {
            throw new Error("Failed to load repositories");
        }

        return response.json()
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
        if (lastPage.hasMore) {
            return lastPage.page + 1
        }
    },
    staleTime: REPOS_STALE_TIME
})
