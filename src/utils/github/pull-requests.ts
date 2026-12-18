import { createAppOctokit, createInstallationOctokit } from "./client.ts";

// Optional helper for the daily batch. No owner recheck and no allowlist DB.
// Notification delivery and the cron schedule are intentionally left to callers.
export async function* listOpenPullRequests() {
  const appOctokit = createAppOctokit();
  for await (const { data: installations } of appOctokit.paginate.iterator(
    appOctokit.rest.apps.listInstallations,
    { per_page: 100 },
  )) {
    for (const installation of installations) {
      if (installation.suspended_at !== null) continue;
      const octokit = createInstallationOctokit(installation.id);
      for await (const { data: repositories } of octokit.paginate.iterator(
        octokit.rest.apps.listReposAccessibleToInstallation,
        { per_page: 100 },
      )) {
        for (const repository of repositories) {
          for await (const { data: pulls } of octokit.paginate.iterator(octokit.rest.pulls.list, {
            owner: repository.owner.login,
            repo: repository.name,
            state: "open",
            per_page: 100,
          })) {
            for (const pull of pulls) {
              if (pull.draft) continue;
              yield { installationId: installation.id, repository, pull };
            }
          }
        }
      }
    }
  }
}
