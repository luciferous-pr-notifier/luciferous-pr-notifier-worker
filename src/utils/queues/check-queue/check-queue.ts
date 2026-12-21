import { env } from "cloudflare:workers";

import { loggingAsyncFunctionWrapper } from "@/utils/logger";
import type { TargetInstallation } from "@/utils/models";

export const batchWriteToCheckQueue = loggingAsyncFunctionWrapper(
  async (messages: MessageSendRequest<TargetInstallation>[]) => {
    await env.CHECK_QUEUE.sendBatch(messages);
  },
  { name: "batchWriteToCheckQueue" },
);
