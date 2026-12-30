import { Env } from "../types";

export interface WorkflowNodeEvent {
    nodeId: string;
    label: string;
    status: "pending" | "running" | "completed" | "error";
    output?: any;
}

export async function emitWorkflowEvent(
    env: Env,
    sessionId: string,
    event: WorkflowNodeEvent
) {
    try {
        const id = env.SESSION_DO.idFromName(sessionId);
        const stub = env.SESSION_DO.get(id);

        await stub.fetch("http://internal/emit-event", {
            method: "POST",
            body: JSON.stringify(event),
            headers: { "Content-Type": "application/json" }
        });
    } catch (e) {
        console.error(`Failed to emit workflow event for session ${sessionId}:`, e);
    }
}
