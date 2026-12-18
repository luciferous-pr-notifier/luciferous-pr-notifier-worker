import type { TypeCronProcessor } from "@/handlers/scheduled/types.ts";

const CRON = "0 17 * * *";

async function processPullsCheck() {}

export const processorPullsCheck: TypeCronProcessor = {
  cron: CRON,
  processor: processPullsCheck,
};
