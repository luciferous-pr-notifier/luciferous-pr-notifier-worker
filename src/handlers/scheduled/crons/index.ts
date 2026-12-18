import type { TypeMappingCronProcessor } from "@/handlers/scheduled/types.ts";

import { processorPullsCheck } from "./pulls-check.ts";

export const mappingCronProcessor: TypeMappingCronProcessor = {
  [processorPullsCheck.cron]: processorPullsCheck.processor,
};
