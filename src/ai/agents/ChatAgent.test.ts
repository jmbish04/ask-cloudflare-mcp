import { Database } from "bun:sqlite";
import { expect, mock, test } from "bun:test";

class DurableObjectStubBase {
  ctx: unknown;
  env: unknown;
  constructor(ctx: unknown, env: unknown) {
    this.ctx = ctx;
    this.env = env;
  }
}

mock.module("cloudflare:workers", () => ({
  DurableObject: DurableObjectStubBase,
  WorkerEntrypoint: DurableObjectStubBase,
  WorkflowEntrypoint: DurableObjectStubBase,
  RpcTarget: DurableObjectStubBase,
  env: {},
}));
mock.module("cloudflare:email", () => ({ EmailMessage: DurableObjectStubBase }));

function createTestAgentEnv() {
  const kv = new Map<string, string>();
  const aiCalls: Array<{ model: string; payload: any }> = [];

  const AI = {
    run: async (model: string, payload: any) => {
      aiCalls.push({ model, payload });
      if (model === "@cf/openai/gpt-oss-120b") {
        // Real Cloudflare Workers AI ResponsesOutput shape for gpt-oss-120b
        return {
          id: "resp_test",
          object: "response",
          output: [
            {
              id: "msg_test",
              type: "message",
              role: "assistant",
              status: "completed",
              content: [{ type: "output_text", text: `Answered: ${payload.input}` }],
            },
          ],
        };
      }
      if (model === "@cf/meta/llama-3.3-70b-instruct-fp8-fast") {
        const schema = payload?.response_format?.json_schema?.schema;
        if (!schema || schema.type !== "object" || schema.properties?.reply?.type !== "string") {
          // Reproduces live Llama 3.3 behavior when given an unserialized ZodObject
          return { response: [] };
        }
        return { response: { reply: "Pong" } };
      }
      return { response: "ok" };
    },
  };

  const DB = {
    prepare: () => ({
      bind: () => ({
        run: async () => ({ success: true }),
        all: async () => ({ results: [] }),
        raw: async () => [],
      }),
      all: async () => ({ results: [] }),
      raw: async () => [],
    }),
  };

  const AGENT_MEMORY = {
    put: async (key: string, value: string) => {
      kv.set(key, value);
    },
    get: async (key: string) => kv.get(key) ?? null,
  };

  return {
    aiCalls,
    env: {
      WORKER_API_KEY: { get: async () => "right-key" },
      AI,
      DB,
      AGENT_MEMORY,
      GITHUB_TOKEN: "gh-test",
    },
  };
}

function createAgentInstance(ChatAgentClass: any, env: any) {
  const sqlite = new Database(":memory:");
  const ctx = {
    storage: {
      sql: {
        exec: (query: string, ...values: any[]) => sqlite.query(query).all(...values),
      },
      get: async () => undefined,
      put: async () => {},
      delete: async () => false,
      list: async () => new Map(),
    },
    blockConcurrencyWhile: async (fn: () => Promise<unknown>) => await fn(),
    waitUntil: () => {},
    getWebSockets: () => [],
  };
  return new ChatAgentClass(ctx, env);
}

test("fresh ChatAgent self-health-check initializes history state and passes structured check", async () => {
  const { ChatAgent } = await import("./ChatAgent");
  const { env } = createTestAgentEnv();
  const agent = createAgentInstance(ChatAgent, env);

  const res = await agent.fetch(
    new Request("https://agent/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-partykit-namespace": "health-check",
        "x-partykit-room": "health-check-room",
      },
      body: JSON.stringify({ health_check: true }),
    })
  );

  expect(res.status).toBe(200);
  const body = (await res.json()) as any;
  expect(body.checks.workerAI_Text).toMatchObject({ status: "OK" });
  expect(body.checks.workerAI_Text.sample).not.toBe("[object Object]");
  expect(body.checks.workerAI_Structured).toMatchObject({ status: "OK" });
  expect(body.status).toBe("OK");
  expect(agent.state.history.length).toBe(4);
}, 15000);

test("POST /api/chat and POST /api/agent/chat answer on a fresh ChatAgent and persist history", async () => {
  const { default: worker, ChatAgent } = await import("../../index");
  const { env } = createTestAgentEnv();
  const instances = new Map<string, any>();

  const CHAT_AGENT = {
    idFromName: (name: string) => name,
    get: (id: string) => {
      let inst = instances.get(id);
      if (!inst) {
        inst = createAgentInstance(ChatAgent, { ...env, CHAT_AGENT });
        instances.set(id, inst);
      }
      return {
        fetch: (input: RequestInfo | URL, init?: RequestInit) =>
          inst.fetch(input instanceof Request ? input : new Request(input, init)),
      };
    },
  };

  const fullEnv = { ...env, CHAT_AGENT };

  const unauthChat = await worker.fetch(
    new Request("https://app.test/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "No key" }),
    }),
    fullEnv as never,
    { waitUntil() {} } as never
  );
  expect(unauthChat.status).toBe(401);

  const res1 = await worker.fetch(
    new Request("https://app.test/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "right-key",
      },
      body: JSON.stringify({ prompt: "First question" }),
    }),
    fullEnv as never,
    { waitUntil() {} } as never
  );

  expect(res1.status).toBe(200);
  const data1 = (await res1.json()) as any;
  expect(data1.response).toContain("First question");

  const res2 = await worker.fetch(
    new Request("https://app.test/api/agent/chat?sessionId=default", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "right-key",
      },
      body: JSON.stringify({ prompt: "Second question" }),
    }),
    fullEnv as never,
    { waitUntil() {} } as never
  );

  expect(res2.status).toBe(200);
  const data2 = (await res2.json()) as any;
  expect(data2.response).toContain("Second question");

  const defaultAgent = instances.get("default");
  expect(defaultAgent.state.history).toHaveLength(4);
}, 15000);
