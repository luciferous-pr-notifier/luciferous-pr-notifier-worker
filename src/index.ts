import { handleFetch } from "@/handlers/fetch";
import { handleSchedule } from "@/handlers/scheduled";
import { initializeLog } from "@/utils/logger";

await initializeLog();

export default {
  fetch: handleFetch,
  scheduled: handleSchedule,
} satisfies ExportedHandler;
