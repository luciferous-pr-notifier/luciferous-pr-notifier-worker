import { Hono } from "hono";

const PATH_HEALTH = "/health";

export const routeHealth = new Hono();

routeHealth.get(PATH_HEALTH, (c) => c.json({ ok: true }));
