import { getLogger } from "@logtape/logtape";
import { createWebMiddleware, Webhooks } from "@octokit/webhooks";
import { env } from "cloudflare:workers";
import { Hono, Context } from "hono";

import { handleInstallationCreated } from "@/utils/github";
import { loggingAsyncFunctionWrapper } from "@/utils/logger";

const PATH_WEBHOOK = "/webhook";
const logger = getLogger(["app", "fetch", "webhook"]);

export const routeWebhook = new Hono();

routeWebhook.post(
  PATH_WEBHOOK,
  loggingAsyncFunctionWrapper(
    async (c: Context) => {
      const webhooks = new Webhooks({ secret: env.GITHUB_APP_WEBHOOK_SECRET });

      webhooks.on("installation.created", async ({ id, payload }) => {
        const task = handleInstallationCreated(payload.installation).catch((error: unknown) => {
          // Do not log the complete error, request headers or webhook payload.
          const status =
            typeof error === "object" && error !== null && "status" in error
              ? error.status
              : undefined;
          logger.warning("Installation processing failed", {
            deliveryId: id,
            installationId: payload.installation.id,
            status,
            error,
          });
          throw new Error("Installation processing failed");
        });

        // Octokit may return 202 after its middleware timeout. Keep the actual
        // processing alive in Workers even if the response has already been sent.
        c.executionCtx.waitUntil(task);
        await task;
      });

      webhooks.onError((err) => {
        logger.error(`error occurred in octokit webhooks: ${err}`, { error: err });
      });

      const middleware = createWebMiddleware(webhooks, {
        path: PATH_WEBHOOK,
        log: {
          debug: () => {},
          info: () => {},
          warn: () => {},
          error: () => {},
        },
      });

      return await middleware(c.req.raw);
    },
    {
      name: "route-webhook-post",
    },
  ),
);
