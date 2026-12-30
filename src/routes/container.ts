import { OpenAPIHono } from "@hono/zod-openapi";
import { Env } from "../types";
import { z } from "zod";

const app = new OpenAPIHono<{ Bindings: Env }>();

// Helper to get container stub
function getContainer(env: Env, id: string) {
    const containerId = env.SANDBOX.idFromName(id);
    return env.SANDBOX.get(containerId);
}

// 1. Terminal WebSocket Proxy
app.get("/:containerId/terminal", async (c) => {
    const containerId = c.req.param("containerId");
    const upgradeHeader = c.req.header("Upgrade");

    if (!upgradeHeader || upgradeHeader !== "websocket") {
        return c.text("Expected Upgrade: websocket", 426);
    }

    const container = getContainer(c.env, containerId);

    // We need to upgrade the current request to a WebSocket
    // AND verify the container is ready to accept it.
    // The container's internal server (e.g. standard headers) should handle the upgrade.

    // Create a new URL for the container fetch, targeting its internal terminal endpoint if it exists,
    // or just proxying the upgrade request to the root if the container handles it there.
    // Assuming the container runs a specialized generic server or we rely on the Container runtime's exec/attach capabilities.
    // However, the prompt implies we proxy to port 8080/8081.
    // The SDK usually allows `stub.fetch("http://anything/...")`.

    // Let's assume we are proxying to the container's exposed HTTP server.
    // If the container matches the prompt's description, it should have a websocket endpoint.
    // "Perform a fetch upgrade request to the container's internal WebSocket"

    return container.fetch(c.req.raw);
});

// 2. File System API
app.get("/:containerId/files", async (c) => {
    const containerId = c.req.param("containerId");
    const path = c.req.query("path") || "/";

    const container = getContainer(c.env, containerId);

    // We can use the 'exec' capability to run 'ls' or 'find' and parse the output,
    // OR if the container exposes a file API.
    // given the prompt says "Input: ?path=/src", "Output: JSON matching Kibo Tree".
    // It's likely better to run a small script inside the container to generate this JSON.

    const script = `
    const args = process.argv.slice(1);
    const fs = require('fs');
    const path = require('path');
    const targetDir = args[0] || ".";
    
    try {
      const items = fs.readdirSync(targetDir, { withFileTypes: true });
      const result = items.map(item => ({
        id: path.join(targetDir, item.name),
        name: item.name,
        type: item.isDirectory() ? "folder" : "file",
        children: item.isDirectory() ? [] : null
      }));
      console.log(JSON.stringify(result));
    } catch (e) {
      console.error(e.message);
      process.exit(1);
    }
  `;

    // We use the container's execute method via RPC or raw fetch if exposed.
    // The `Sandbox` class has `async execute(command: string[], options?: any)`.
    // But wait, `Sandbox` is a class, the `stub` doesn't automatically expose methods unless using RPC.
    // `start` and `fetch` are standard. 
    // If `Sandbox` extends `Container` and uses `worker_rpc` (which isn't native yet to base `fetch`), 
    // we might need to send a specific POST request that `Sandbox.fetch` handles, OR
    // if `Sandbox` exposes an RPC interface.

    // The prompt says: "Perform a fetch upgrade request..." for terminal.
    // For `exec` it says "Execute the command via the Container API".

    // Looking at `src/containers/sandbox.ts`, it has `execute`. 
    // But to call it from `c.env.SANDBOX.get(id)`, we usually need to define an RPC interface/WorkerEntrypoint 
    // OR send a fetch request that the DO handles and calls `this.execute()`.

    // Does `Sandbox` extend `DurableObject`? Yes (via `Container`).
    // Does it check for RPC? 
    // `Container` from `@cloudflare/containers` usually wraps `fetch` to handle standard container requests (like HTTP to the internal service).
    // If we want to call `execute`, we might need to subclass `fetch` in `Sandbox` or use RPC.

    // Since `Sandbox` implementation in `sandbox.ts` DOES NOT override `fetch` (it uses `super(state, env)`), 
    // `Container.fetch` likely proxies HTTP requests to the container's internal port.
    // So we probably can't call `execute` directly unless we use RPC.

    // HOWEVER, `c.env.SANDBOX` is likely defined in `wrangler.jsonc` as a Durable Object.
    // If we switch to using RPC, we need to change how we access it. 
    // `const stub = c.env.SANDBOX.get(id)`.
    // If `Sandbox` is a `WorkerEntrypoint` (which DOs are in the new model), `stub` can be cast to `Stub<Sandbox>`.

    // Let's assume (based on `src/index.ts` usage for Chatter) that we are using standard `fetch`.
    // Wait, `ChatAgent` route does: `return stub.fetch(c.req.raw);`.

    // The prompt says: "Obtain the Container stub... Perform a `fetch` upgrade".

    // Implementation Strategy:
    // For `files` and `exec`, since we can't easily call `execute` via `fetch` proxying (as that goes to the internal server 8081),
    // we may need to modify `Sandbox.ts` to expose an RPC method or handle a special path.
    // OR, we assume the internal server has endpoints for this. 
    // BUT, the prompt implies "Execute the command via the Container API".

    // Let's look at `src/containers/sandbox.ts`. It HAS `execute`.
    // If I cast `stub` to `Stub<Sandbox>`, I can call `await stub.execute(...)`.
    // This requires the class to extend `DurableObject` from `cloudflare:workers` (new style) or use `WorkerEntrypoint`.

    // Let's check `src/containers/sandbox.ts` imports.
    // `import { Container } from "@cloudflare/containers";`

    // Be safe: use RPC if possible.

    const stub = container as unknown as any; // Cast to untyped for RPC access

    // For `files` (using `exec` to run node script)
    const result = await stub.execute(["node", "-e", script]);

    if (result.exitCode !== 0) {
        return c.json({ error: result.stderr }, 500);
    }

    try {
        const list = JSON.parse(result.stdout);
        return c.json(list);
    } catch (e) {
        return c.json({ error: "Failed to parse listing", output: result.stdout }, 500);
    }
});

// 3. Exec API
app.post("/:containerId/exec", async (c) => {
    const containerId = c.req.param("containerId");
    const body = await c.req.json();
    const schema = z.object({
        command: z.string(),
        args: z.array(z.string()).optional(),
        cwd: z.string().optional()
    });

    const parse = schema.safeParse(body);
    if (!parse.success) {
        return c.json({ error: parse.error }, 400);
    }

    const { command, args, cwd } = parse.data;

    const container = getContainer(c.env, containerId);
    // RPC call
    const stub = container as unknown as any;
    const result = await stub.execute([command, ...(args || [])], { cwd });

    return c.json(result);
});

export default app;
