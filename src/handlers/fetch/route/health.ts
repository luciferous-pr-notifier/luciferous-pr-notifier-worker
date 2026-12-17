import { Hono } from "hono";

export const routeHealth = new Hono();

routeHealth.get("/", (c) => c.json({ ok: true }));
