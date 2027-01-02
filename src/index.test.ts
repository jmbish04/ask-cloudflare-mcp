import { expect, mock, test } from "bun:test";

class Stub {
  constructor(public ctx?: unknown, public env?: unknown) {}
}
mock.module("cloudflare:workers", () => ({ DurableObject: Stub, WorkerEntrypoint: Stub, WorkflowEntrypoint: Stub, RpcTarget: Stub, env: {} }));
mock.module("cloudflare:email", () => ({ EmailMessage: Stub }));

const status = async (path: string, headers: Record<string, string>) => {
  const { default: worker } = await import("./index");
  const env = { WORKER_API_KEY: { get: async () => "right-key" }, DB: {} };
  const res = await worker.fetch(new Request(`https://app.test${path}`, { headers }), env as never, { waitUntil() {} } as never);
  return res.status;
};
const socket = { Upgrade: "websocket" };

test("/ws refuses a connection without the right key", async () => {
  expect(await status("/ws", socket)).toBe(401);
  expect(await status("/ws?key=wrong", socket)).toBe(401);
});
// 500 here means the request got through: Bun has no WebSocketPair, and the test has no database.
test("/ws lets the right key through", async () => {
  expect(await status("/ws?key=right-key", socket)).toBe(500);
});
test("the health pages find their data address, and it needs the key", async () => {
  for (const path of ["/api/health", "/api/health/latest"]) {
    expect(await status(path, { "x-api-key": "right-key" })).toBe(500);
    expect(await status(path, {})).toBe(401);
  }
});
