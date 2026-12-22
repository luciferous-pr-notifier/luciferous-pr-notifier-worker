import { bindings, defineConfig } from "cf/config";

import { QUEUE as queueInstallationScan } from "./src/handlers/queue/queues/installation-scan/queue.ts";
import { CRON as cronCheckingInstallations } from "./src/handlers/scheduled/crons/check-installations/schedule.ts";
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
      GITHUB_APP_PRIVATE_KEY: bindings.secret(),
      GITHUB_APP_CLIENT_ID: bindings.secret(),
      GITHUB_APP_WEBHOOK_SECRET: bindings.secret(),
      GITHUB_USER_ID: bindings.secret(),
      CHECK_QUEUE: bindings.queue({ name: queueInstallationScan }),
    },
    triggers: [
      { type: "scheduled", schedule: cronCheckingInstallations },
      {
        type: "queue",
        name: queueInstallationScan,
        maxBatchSize: 1,
        maxConcurrency: 5,
        maxRetries: 3,
      },
    ],
    tailConsumers: [{ worker: "error-notification-tail-worker" }],
  },
});
