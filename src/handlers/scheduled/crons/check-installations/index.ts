import type { TypeCronProcessor } from "@/handlers/scheduled/types.ts";

import { processCheckingInstallations } from "./check-installations.ts";
import { CRON } from "./schedule.ts";

export const processorCheckingInstallations: TypeCronProcessor = {
  cron: CRON,
  processor: processCheckingInstallations,
};
