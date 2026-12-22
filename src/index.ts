import { handleFetch } from "@/handlers/fetch";
import { handleQueue } from "@/handlers/queue";
import { handleSchedule } from "@/handlers/scheduled";
import { initializeLog } from "@/utils/logger";

await initializeLog();

export default {
  fetch: handleFetch,
  scheduled: handleSchedule,
  queue: handleQueue,
} satisfies ExportedHandler;
