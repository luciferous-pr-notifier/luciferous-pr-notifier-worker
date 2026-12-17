import { handleFetch } from "@/handlers/fetch";
import { initialize } from "@/utils/logger";

await initialize();

export default {
  fetch: handleFetch,
} satisfies ExportedHandler;
