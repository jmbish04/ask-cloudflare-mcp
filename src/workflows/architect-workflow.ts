import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from 'cloudflare:workers';
import { Env } from '../types';
import { generateStructured } from '../ai/providers/worker-ai';
import { queryMCP } from '../mcp/mcp-client';

type ArchitectParams = {
    sessionId: string;
    prdContent: string;
    repoContext: any;
};

type FileAction = {
    type: "create" | "modify" | "delete";
    path: string;
    content?: string;
};

export class ArchitectWorkflow extends WorkflowEntrypoint<Env, ArchitectParams> {
    async run(event: WorkflowEvent<ArchitectParams>, step: WorkflowStep) {
        const { sessionId, prdContent } = event.payload;
        const ai = this.env.AI;

        // Helper for emitting events
        const emit = async (nodeId: string, label: string, status: "pending" | "running" | "completed" | "error", output?: any) => {
            const { emitWorkflowEvent } = await import('../utils/workflow-events');
            await emitWorkflowEvent(this.env, sessionId, { nodeId, label, status, output });
        };

        try {
            await emit("start", "Architect Agent Started", "running");

            // Step 1: Analyze PRD & Check Docs
            await emit("analyze", "Analyzing PRD & Checking Docs", "running");
            const analysis = await step.do('analyze-prd', async () => {
                // simple keyword extraction to check docs
                // In a real scenario, use LLM to extract keywords
                const keywords = ["Durable Objects", "Workers AI", "Vectorize", "D1", "R2", "Queues", "Hyperdrive"];
                const foundKeywords = keywords.filter(k => prdContent.includes(k));

                const docsSummary: string[] = [];
                if (foundKeywords.length > 0) {
                    // Check MCP for docs
                    try {
                        const mcpResult = await queryMCP(
                            "cloudflare-docs",
                            "search",
                            { query: `Best practices for ${foundKeywords.join(", ")}` }
                        );
                        // The mcpResult format depends on the tool implementation
                        // Assuming it returns text or structured data we can stringify
                        docsSummary.push(JSON.stringify(mcpResult).slice(0, 1000));
                    } catch (e) {
                        console.error("MCP Doc Check failed", e);
                    }
                }
                return { foundKeywords, docsSummary };
            });
            await emit("analyze", "Analysis Complete", "completed", analysis);

            // Step 2: Plan File Structure
            await emit("plan", "Planning File Structure", "running");
            const plan = await step.do('plan-structure', async () => {
                const prompt = `
                    You are a Software Architect.
                    Goal: Create a file structure based on the PRD and Cloudflare best practices.
                    
                    PRD:
                    ${prdContent}
                    
                    Docs Context:
                    ${analysis.docsSummary.join("\n")}
                    
                    Output a list of actions to create the necessary files.
                 `;

                const schema = {
                    type: "object",
                    properties: {
                        actions: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    type: { type: "string", enum: ["create"] },
                                    path: { type: "string" },
                                    content: { type: "string" }
                                },
                                required: ["type", "path", "content"]
                            }
                        },
                        explanation: { type: "string" }
                    },
                    required: ["actions", "explanation"]
                };

                return await generateStructured<{ actions: FileAction[]; explanation: string }>(
                    ai, prompt, schema
                );
            });
            await emit("plan", "Plan Generated", "completed", { fileCount: plan.actions.length });

            // Step 3: Execute (Scaffold)
            await emit("execute", "Scaffolding Files", "running");
            await step.do('scaffold', async () => {
                const containerId = this.env.SANDBOX.idFromName("default"); // or sessionId if one-to-one
                // Use a default container for now as prompt implied "sandbox-001" style but didn't specify mapping
                // We'll use a fixed ID or assume sessionId maps to it.
                // Let's use "sandbox-001" as a default/shared one for demo, or better, derive from logic.
                // For safety, let's use "default".
                const containerStub = this.env.SANDBOX.get(containerId);
                const stub = containerStub as unknown as any; // RPC/Exec access

                for (const action of plan.actions) {
                    if (action.type === 'create' && action.content) {
                        // Write file via simple echo or node script?
                        // If content allows, echo is risky with escaping.
                        // Better to use a node script to write file
                        const script = `
                            const fs = require('fs');
                            const path = require('path');
                            const filePath = "${action.path}";
                            const content = ${JSON.stringify(action.content)};
                            
                            // ensure dir exists
                            const dir = path.dirname(filePath);
                            if (!fs.existsSync(dir)){
                                fs.mkdirSync(dir, { recursive: true });
                            }
                            fs.writeFileSync(filePath, content);
                        `;

                        await stub.execute(["node", "-e", script]);
                    }
                }
            });
            await emit("execute", "Scaffolding Complete", "completed");

            // Step 4: Notify
            await emit("scaffold_complete", "Ready for Review", "completed");

            return { success: true, plan: plan.explanation };

        } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            await emit("error", "Architect Failed", "error", { error: msg });
            throw error;
        }
    }
}
