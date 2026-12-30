import { expect, test } from "bun:test";
import { Hono } from "hono";
import { requireApiKey } from "./require-api-key";

const app = new Hono().use("/api/*", requireApiKey as never).get("/api/x", (c) => c.text("secret data"));
const store = { get: async () => "right-key" };
const call = async (env: object, key?: string, path = "/api/x", more = {}) => {
  const res = await app.request(path, { headers: { ...(key ? { "x-api-key": key } : {}), ...more } }, env);
  return [res.status, (await res.text()).includes("secret data")];
};

test("the store key opens the API", async () => {
  expect(await call({ WORKER_API_KEY: store }, "right-key")).toEqual([200, true]);
});
test("?key= works for a WebSocket only", async () => {
  expect(await call({ WORKER_API_KEY: store }, undefined, "/api/x?key=right-key", { Upgrade: "websocket" })).toEqual([200, true]);
  expect(await call({ WORKER_API_KEY: store }, undefined, "/api/x?key=wrong", { Upgrade: "websocket" })).toEqual([401, false]);
  expect(await call({ WORKER_API_KEY: store }, undefined, "/api/x?key=right-key")).toEqual([401, false]);
});
test("a wrong or missing key is refused", async () => {
  expect(await call({ WORKER_API_KEY: store }, "wrong")).toEqual([401, false]);
  expect(await call({ WORKER_API_KEY: store }, "[object Object]")).toEqual([401, false]);
  expect(await call({ WORKER_API_KEY: store })).toEqual([401, false]);
});
test("no configured key, or a store that fails, lets nobody in", async () => {
  expect(await call({})).toEqual([503, false]);
  expect(await call({}, "any")).toEqual([503, false]);
  expect(await call({ WORKER_API_KEY: "old-plain-secret" }, "old-plain-secret")).toEqual([503, false]);
  expect(await call({ WORKER_API_KEY: { get: async () => { throw new Error("down"); } } }, "any")).toEqual([503, false]);
});
