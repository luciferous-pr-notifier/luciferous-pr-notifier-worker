import type { TypeMappingCronProcessor } from "@/handlers/scheduled/types.ts";

import { processorCheckingInstallations } from "./check-installations";

export const mappingCronProcessor: TypeMappingCronProcessor = {
  [processorCheckingInstallations.cron]: processorCheckingInstallations.processor,
};
