import { loggingHandler } from "@/utils/logger/logging-function-wrapper.ts";

import { mappingCronProcessor } from "./crons";

export const handleSchedule = loggingHandler(
  async (controller: ScheduledController) => {
    const processor = mappingCronProcessor[controller.cron];
    if (!processor) {
      throw new Error(`unimplemented cron processor (${controller.cron})`, {
        cause: { cron: controller.cron },
      });
    }
    await processor();
  },
  {
    name: "handleSchedule",
  },
);
