import { env } from "cloudflare:workers";

import type { TypeCronProcessor } from "@/handlers/scheduled/types.ts";
import { createAppOctokit } from "@/utils/github";
import { loggingAsyncFunctionWrapper } from "@/utils/logger";
import type { TargetInstallation } from "@/utils/models";

const CRON = "0 17 * * *";

export const processPullsCheck = loggingAsyncFunctionWrapper(
  async (): Promise<void> => {
    const allInstallationIds = await listInstallations();
    const messages: MessageSendRequest<TargetInstallation>[] = allInstallationIds.map(
      (installationId) => ({
        body: { installationId },
        contentType: "json",
      }),
    );
    await env.CHECK_QUEUE.sendBatch(messages);
  },
  { name: "processPullsCheck" },
);

const listInstallations = loggingAsyncFunctionWrapper(
  async (): Promise<number[]> => {
    const appOctokit = createAppOctokit();
    return appOctokit.paginate(
      appOctokit.rest.apps.listInstallations,
      { per_page: 100 },
      ({ data }) =>
        data
          .filter((installation) => installation.suspended_at === null)
          .map((installation) => installation.id),
    );
  },
  {
    name: "listInstallations",
  },
);

export const processorPullsCheck: TypeCronProcessor = {
  cron: CRON,
  processor: processPullsCheck,
};
