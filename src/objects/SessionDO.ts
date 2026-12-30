import { DurableObject } from "cloudflare:workers";
import { Env } from "../types";

// Types for Session State
interface UserCursor {
    fileId: string;
    line: number;
    col: number;
    color: string;
}

interface User {
    id: string;
    name: string;
    cursor?: UserCursor;
}

// WebSocket Message Types
type InboundMessage =
    | { type: "join"; userId: string; name?: string }
    | { type: "cursor_move"; userId: string; fileId: string; position: { line: number; column: number } }
    | { type: "subscribe_workflow"; workflowId: string };

type OutboundMessage =
    | { type: "cursor_update"; userId: string; fileId: string; position: { line: number; column: number } }
    | { type: "workflow_event"; nodeId: string; label: string; status: string; output?: any }
    | { type: "user_joined"; user: User }
    | { type: "error"; message: string };

export class SessionDO extends DurableObject<Env> {
    // State
    sessions: Set<WebSocket> = new Set();
    users: Map<string, User> = new Map();
    cursors: Map<string, UserCursor> = new Map();
    activeWorkflow: string | null = null;

    constructor(ctx: DurableObjectState, env: Env) {
        super(ctx, env);
    }

    async fetch(request: Request): Promise<Response> {
        const url = new URL(request.url);

        // WebSocket Upgrade
        if (url.pathname.endsWith("/ws")) {
            const upgradeHeader = request.headers.get("Upgrade");
            if (!upgradeHeader || upgradeHeader !== "websocket") {
                return new Response("Expected Upgrade: websocket", { status: 426 });
            }

            const client = new WebSocketPair();
            const [clientSocket, serverSocket] = Object.values(client);

            this.handleSession(serverSocket);

            return new Response(null, {
                status: 101,
                webSocket: clientSocket,
            });
        }

        // Workflow Event Webhook (Internal)
        if (url.pathname.endsWith("/emit-event") && request.method === "POST") {
            const event = await request.json() as any;
            this.broadcast({
                type: "workflow_event",
                ...event
            });
            return new Response("OK");
        }

        return new Response("Not Found", { status: 404 });
    }

    handleSession(ws: WebSocket) {
        // accept the socket
        (ws as any).accept();
        this.sessions.add(ws);

        ws.addEventListener("message", (msg) => {
            try {
                const data = JSON.parse(msg.data.toString()) as InboundMessage;
                this.handleMessage(ws, data);
            } catch (e) {
                console.error("Invalid message:", e);
            }
        });

        ws.addEventListener("close", () => {
            this.sessions.delete(ws);
            // Optional: Cleanup user from map if we had a way to map socket -> user
        });
    }

    handleMessage(ws: WebSocket, msg: InboundMessage) {
        switch (msg.type) {
            case "join":
                const newUser: User = { id: msg.userId, name: msg.name || "Anonymous" };
                this.users.set(msg.userId, newUser);
                // Map socket to user? For refined handling later.

                // Notify others
                this.broadcast({ type: "user_joined", user: newUser }, ws);
                break;

            case "cursor_move":
                const cursor: UserCursor = {
                    fileId: msg.fileId,
                    line: msg.position.line,
                    col: msg.position.column,
                    color: "#ff0000" // default for now, could be dynamic
                };
                this.cursors.set(msg.userId, cursor);

                // Broadcast to others
                this.broadcast({
                    type: "cursor_update",
                    userId: msg.userId,
                    fileId: msg.fileId,
                    position: msg.position
                }, ws);
                break;

            case "subscribe_workflow":
                // Future: Group subscriptions
                break;
        }
    }

    broadcast(msg: OutboundMessage, excludeWs?: WebSocket) {
        const payload = JSON.stringify(msg);
        for (const ws of this.sessions) {
            if (ws !== excludeWs && ws.readyState === WebSocket.READY_STATE_OPEN) {
                ws.send(payload);
            }
        }
    }
}
