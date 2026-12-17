import { bindings, defineConfig } from "cf/config";

import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "luciferous-pr-notifier-worker",
    compatibilityDate: "2026-12-08",
    workersDev: false,
    previewUrls: false,
    observability: {
      enabled: true,
      logs: {
        enabled: true,
        invocationLogs: false,
      },
    },
    entrypoint,
    env: {
      WORLD: bindings.text("World"),
    },
  },
});
