import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from 'cloudflare:workers';
import { queryMCP } from '../mcp/mcp-client';
import { VectorizeService } from '../data/vectorize_service';
import { generateStructured } from '../ai/providers/worker-ai';


type ResearchParams = {
    sessionId: string;
    query: string;
    mode: 'feasibility' | 'enrichment' | 'error_fix';
};

export class ResearchWorkflow extends WorkflowEntrypoint<Env, ResearchParams> {
    async run(event: WorkflowEvent<ResearchParams>, step: WorkflowStep) {
        const { sessionId, query, mode } = event.payload;
        const ai = this.env.AI;
        const kv = this.env.QUESTIONS_KV;

        // Initialize Emitter
        const emit = async (nodeId: string, label: string, status: "pending" | "running" | "completed" | "error", output?: any) => {
            const { emitWorkflowEvent } = await import('../utils/workflow-events');
            await emitWorkflowEvent(this.env, sessionId, { nodeId, label, status, output });
        };

        await emit("step_0", "Initializing Research Parameters", "running");

        // Helper to update status for the Frontend Visualizer (legacy KV + new Event)
        const updateStatus = async (status: string, details?: string, data?: any) => {
            // New event emission
            await emit(`status_${status}`, details || status, "running", data);

            // Legacy KV (keep for persistence/dashboard)
            await step.do(`update-status-${status}-${Date.now()}`, async () => {
                await kv.put(`research:${sessionId}`, JSON.stringify({
                    status,
                    details,
                    data,
                    timestamp: new Date().toISOString()
                }));
            });
        };

        // Step 1: Brainstorm
        await emit("step_1_brainstorm", "Brainstorming Questions", "running");
        const subQueries = await step.do('brainstorm', async () => {
            const prompt = `Given the user query "${query}" and research mode "${mode}", generate 3 specific, targeted questions to ask the Cloudflare documentation.`;
            const schema = {
                type: "object",
                properties: {
                    questions: { type: "array", items: { type: "string" } }
                },
                required: ["questions"],
                additionalProperties: false
            };

            try {
                const result = await generateStructured<{ questions: string[] }>(
                    ai,
                    prompt,
                    schema,
                    { structuringInstruction: "Generate exactly 3 specific questions related to the user query." }
                );
                return result.questions;
            } catch (e) {
                return [query];
            }
        });
        await emit("step_1_brainstorm", "Questions Generated", "completed", { subQueries });

        // Step 2: Search Hybrid (Vector + Keyword)
        await emit("step_2_search", "Searching Documentation", "running", { subQueries });
        const matches = await step.do("hybrid-search", async () => {
            const vectorService = new VectorizeService(this.env);
            return await vectorService.searchHybrid(query, { topK: 10 });
        });
        await emit("step_2_search", "Search Completed", "completed", { matchCount: matches.length });

        // Step 3: Synthesis (Structured Output)
        await emit("step_3_synth", "Synthesizing Report", "running");
        const finalOutput = await step.do('synthesize', async () => {
            const context = JSON.stringify(matches);
            const prompt = `You are a Cloudflare Expert. Analyze the data and produce a response for: "${query}". Research Data: ${context}.`;

            const schema = {
                type: "object",
                properties: {
                    report: { type: "string", description: "Markdown analysis report" },
                    files: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                name: { type: "string" },
                                language: { type: "string" },
                                code: { type: "string" }
                            },
                            required: ["name", "language", "code"]
                        }
                    }
                },
                required: ["report", "files"],
                additionalProperties: false
            };

            try {
                return await generateStructured<{ report: string; files: any[] }>(
                    ai,
                    prompt,
                    schema,
                    { structuringInstruction: "Produce a detailed report and valid code files if applicable." }
                );
            } catch (e) {
                return {
                    report: "Analysis failed due to model error.",
                    files: []
                };
            }
        });

        // Step 4: Save & Complete
        await step.do('save', async () => {
            await kv.put(`research:${sessionId}`, JSON.stringify({
                status: 'completed',
                report: finalOutput.report,
                files: finalOutput.files,
                timestamp: new Date().toISOString()
            }));
        });

        await emit("complete", "Research Completed", "completed");

        return finalOutput;
    }
}
