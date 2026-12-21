import { createAppOctokit } from "@/utils/github";
import { loggingAsyncFunctionWrapper } from "@/utils/logger";
import type { TargetInstallation } from "@/utils/models";
import { batchWriteToCheckQueue } from "@/utils/queues/check-queue";

export const processCheckingInstallations = loggingAsyncFunctionWrapper(
  async (): Promise<void> => {
    const allInstallationIds = await listInstallations();
    const messages: MessageSendRequest<TargetInstallation>[] = allInstallationIds.map(
      (installationId) => ({
        body: { installationId },
        contentType: "json",
      }),
    );
    await batchWriteToCheckQueue(messages);
  },
  { name: "processCheckingInstallations" },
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
