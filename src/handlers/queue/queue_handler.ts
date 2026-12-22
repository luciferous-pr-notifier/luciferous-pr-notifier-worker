import { loggingHandler } from "@/utils/logger/logging-function-wrapper.ts";

import { mappingQueueProcessor } from "./queues";

export const handleQueue = loggingHandler(
  async (batch: MessageBatch): Promise<void> => {
    const processor = mappingQueueProcessor[batch.queue];
    if (!processor) {
      throw new Error(`unimplemented queue processor (${batch.queue})`, {
        cause: { queue: batch.queue },
      });
    }
    await processor(batch);
  },
  {
    name: "handleQueue",
  },
);
