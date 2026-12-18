import { getLogger } from "@logtape/logtape";
import { Hono } from "hono";

import { routeHealth, routeWebhook } from "./route";

const logger = getLogger(["app", "api", "error"]);
const app = new Hono();

app.route("/health", routeHealth);
app.route("/", routeWebhook);

app.notFound((c) => c.json({ message: "Not Found" }, 404));

app.onError((err, c) => {
  logger.error(`error occurred in api: ${err}`, { error: err });

  return c.json({ message: "Internal Server Error" }, 500);
});

export const handleFetch = app.fetch;
