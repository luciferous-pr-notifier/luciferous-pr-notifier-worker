import type { TypeMappingQueueProcessor } from "@/handlers/queue/types.ts";

import { processorInstallationScan } from "./installation-scan";

export const mappingQueueProcessor: TypeMappingQueueProcessor = {
  [processorInstallationScan.queue]: processorInstallationScan.processor,
};
