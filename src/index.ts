import { handleFetch } from "@/handlers/fetch";
import { initializeLog } from "@/utils/logger";

await initializeLog();

export default {
  fetch: handleFetch,
} satisfies ExportedHandler;
