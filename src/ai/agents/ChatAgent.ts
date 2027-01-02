
import { BaseAgent } from "./BaseAgent";
import { AgentState } from "./types";

export interface ChatState extends AgentState {
    // Extended state can be added here
}

export class ChatAgent extends BaseAgent<Env, ChatState> {

    agentName = "Chat Agent";

    // -- ROUTER / ENTRYPOINT --

    async onRequest(request: Request) {
        if (request.method === "POST") {
            try {
                const { prompt, provider, stream = false, health_check = false } = await request.json() as {
                    prompt: string;
                    provider?: 'gemini' | 'openai' | 'worker-ai';
                    stream?: boolean;
                    health_check?: boolean;
                };

                if (health_check) {
                    const health = await this.performSelfHealthCheck();
                    return Response.json(health);
                }

                if (!prompt) {
                    return Response.json({ error: "Missing prompt" }, { status: 400 });
                }

                const hasOpenAiKey = Boolean((this.env as unknown as Record<string, unknown>).OPENAI_API_KEY);
                const selectedProvider = provider ?? (hasOpenAiKey ? "openai" : "worker-ai");

                if (stream && selectedProvider !== "worker-ai") {
                    // Use the new streamResponse method
                    const result = await this.streamResponse(prompt, selectedProvider);
                    // Return the stream directly associated with the AI SDK result
                    // @ts-ignore - method exists in runtime
                    return result.toDataStreamResponse();
                }

                // Standard Generation
                let responseText = "";
                if (selectedProvider === "openai") {
                    responseText = await this.generateTextWithOpenAI(prompt);
                } else if (selectedProvider === "worker-ai") {
                    responseText = await this.generateTextWithWorkerAI(prompt);
                } else {
                    responseText = await this.generateTextWithGemini(prompt);
                }

                return Response.json({ response: responseText, provider: selectedProvider });

            } catch (error) {
                console.error("ChatAgent Error:", error);
                return Response.json({ error: String(error) }, { status: 500 });
            }
        }
        return new Response("Method not allowed. Use POST.", { status: 405 });
    }
}
