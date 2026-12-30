import type { MiddlewareHandler } from "hono";

type StoreSecret = { get(): Promise<string> };

/**
 * Lets a request through only with the shared WORKER_API_KEY from the Secret Store.
 * No key, a store failure, or an old plain-text secret under this name means no access.
 */
export const requireApiKey: MiddlewareHandler<{ Bindings: { WORKER_API_KEY?: StoreSecret } }> = async (c, next) => {
  let validKey: string | undefined;
  try {
    validKey = await c.env.WORKER_API_KEY?.get();
  } catch (err) {
    console.error("Could not read WORKER_API_KEY:", err);
  }
  if (!validKey) return c.json({ error: "Service unavailable" }, 503);

  // Browsers cannot set a header on a WebSocket. Anywhere else, a key in the URL ends up in logs.
  const isWebSocket = c.req.header("Upgrade")?.toLowerCase() === "websocket";
  const apiKey = c.req.header("x-api-key") || (isWebSocket ? c.req.query("key") : undefined);
  if (!apiKey) return c.json({ error: "Unauthorized: Missing API Key" }, 401);
  if (apiKey !== validKey) return c.json({ error: "Unauthorized: Invalid API Key" }, 401);
  await next();
};
