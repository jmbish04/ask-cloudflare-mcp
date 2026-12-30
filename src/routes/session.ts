import { OpenAPIHono } from "@hono/zod-openapi";
import { Env } from "../types";

const app = new OpenAPIHono<{ Bindings: Env }>();

app.get("/:sessionId/ws", async (c) => {
    const sessionId = c.req.param("sessionId");
    const id = c.env.SESSION_DO.idFromName(sessionId);
    const stub = c.env.SESSION_DO.get(id);
    return stub.fetch(c.req.raw);
});

export default app;
