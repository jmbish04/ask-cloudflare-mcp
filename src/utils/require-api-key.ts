import type { MiddlewareHandler } from "hono";

/** A Secret Store binding is an object with get(). In local dev, .dev.vars gives a plain string. */
type KeyBinding = { get(): Promise<string> } | string | undefined;

/** Lets a request through only with the shared WORKER_API_KEY. No configured key means no access. */
export const requireApiKey: MiddlewareHandler<{ Bindings: { WORKER_API_KEY?: KeyBinding } }> = async (c, next) => {
  const binding = c.env.WORKER_API_KEY;
  let validKey: string | undefined;
  try {
    validKey = typeof binding === "string" ? binding : await binding?.get();
  } catch (err) {
    console.error("Could not read WORKER_API_KEY:", err);
  }
  if (!validKey) return c.json({ error: "The server has no API key" }, 503);

  const apiKey = c.req.header("x-api-key") || c.req.query("key");
  if (!apiKey) return c.json({ error: "Unauthorized: Missing API Key" }, 401);
  if (apiKey !== validKey) return c.json({ error: "Unauthorized: Invalid API Key" }, 401);
  await next();
};
