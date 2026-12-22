import type { TypeQueueProcessor } from "@/handlers/queue/types.ts";

import { processInstallationScan } from "./installation-scan.ts";
import { QUEUE } from "./queue.ts";

export const processorInstallationScan: TypeQueueProcessor = {
  queue: QUEUE,
  processor: processInstallationScan,
};
