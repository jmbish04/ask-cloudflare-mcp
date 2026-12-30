import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from 'cloudflare:workers';
import { generateStructured } from '../ai/providers/worker-ai';
import * as github from '../mcp/tools/git/github';

type EngineerParams = {
    sessionId: string;
    repoUrl: string; // e.g., https://github.com/owner/repo
    filePath: string;
    currentCode?: string; // If not provided, will fetch
    instruction: string; // What to fix
};

type EngineerResult = {
    success: boolean;
    prUrl?: string;
    error?: string;
};

export class EngineerWorkflow extends WorkflowEntrypoint<Env, EngineerParams> {
    async run(event: WorkflowEvent<EngineerParams>, step: WorkflowStep) {
        const { sessionId, repoUrl, filePath, instruction } = event.payload;
        let { currentCode } = event.payload;
        const ai = this.env.AI;
        const kv = this.env.QUESTIONS_KV; // Reusing KV for status updates if needed

        // Helper for emitting events
        const emit = async (nodeId: string, label: string, status: "pending" | "running" | "completed" | "error", output?: any) => {
            const { emitWorkflowEvent } = await import('../utils/workflow-events');
            await emitWorkflowEvent(this.env, sessionId, { nodeId, label, status, output });
        };

        // Extract Owner/Repo
        const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
        if (!match) {
            const error = "Invalid GitHub URL";
            await emit("error", "Validation", "error", { error });
            throw new Error(error);
        }
        const owner = match[1];
        const repo = match[2];
        // const token = this.env.GITHUB_TOKEN; // No longer needed as a separate const, used directly

        // Removed updateStatus helper

        try {
            // Step 1: Init & Fetch
            await emit("step_1_init", "Initializing Workspace", "running");
            const defaultBranch = await step.do('get-default-branch', async () => {
                return await github.getDefaultBranch(this.env, owner, repo);
            });

            // If currentCode missing, fetch it
            if (!currentCode) {
                await emit("step_1_fetch", "Fetching File Content", "running");
                currentCode = await step.do('fetch-file', async () => {
                    try {
                        return await github.fetchGitHubFile(this.env, owner, repo, filePath);
                    } catch (e) {
                        // File might not exist (new file creation)
                        return "";
                    }
                });
            }
            await emit("step_1_init", "Workspace Ready", "completed", { defaultBranch });

            // Step 2: Plan Changes (AI)
            await emit("step_2_plan", "Generating Code Fix", "running");
            const plan = await step.do('plan-changes', async () => {
                const prompt = `
                    You are a Senior Software Engineer.
                    Task: Implement the requested change to the file.
                    
                    File: ${filePath}
                    Instruction: ${instruction}
                    
                    Current Code:
                    ${currentCode || "(New File)"}
                    
                    Output the FULL new content of the file. Do not use diffs.
                `;

                const schema = {
                    type: "object",
                    properties: {
                        newContent: { type: "string", description: "The complete new source code for the file" },
                        prTitle: { type: "string" },
                        prBody: { type: "string", description: "Detailed description of changes for the PR" }
                    },
                    required: ["newContent", "prTitle", "prBody"]
                };

                return await generateStructured<{ newContent: string; prTitle: string; prBody: string }>(
                    ai,
                    prompt,
                    schema
                );
            });
            await emit("step_2_plan", "Code Generated", "completed", { prTitle: plan.prTitle });

            // Step 3: Execute Git Ops
            await emit("step_3_exec", " pushing Changes to GitHub", "running");
            const prUrl = await step.do('git-ops', async () => {
                const baseSha = await github.getRef(this.env, owner, repo, `heads/${defaultBranch}`);

                // Unique branch name
                const branchName = `fix/ai-${sessionId}-${Date.now().toString().slice(-4)}`;

                // Create Branch
                await github.createBranch(this.env, owner, repo, branchName, baseSha);

                // Check if file exists to get SHA for update (if not new)
                let fileSha: string | undefined;
                if (currentCode) {
                    try {
                        // We need the metadata to get the sha, fetchGitHubFile only returns content string
                        // So we use getRepoStructure for a single file check or just capture it differently
                        // Actually active engineering usually implies we might need the SHA.
                        // Let's do a quick metadata fetch.
                        // Optimization: github.ts doesn't expose a specific getSha tool yet.
                        // Let's reuse fetch but raw? Or just fail if no sha?
                        // createOrUpdateFile needs sha if updating.

                        // Re-fetching strictly for SHA to be safe
                        const url = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${branchName}`;
                        const res = await fetch(url, {
                            headers: {
                                Authorization: `Bearer ${this.env.GITHUB_TOKEN}`,
                                "User-Agent": "Ask-Cloudflare-MCP"
                            }
                        });
                        if (res.ok) {
                            const meta = await res.json() as any;
                            fileSha = meta.sha;
                        }
                    } catch (e) { /* ignore, assume new */ }
                }

                // Commit File
                await github.createOrUpdateFile(
                    this.env,
                    owner,
                    repo,
                    filePath,
                    plan.newContent,
                    `feat: ${plan.prTitle}`,
                    branchName,
                    fileSha
                );

                // Open PR
                const pr = await github.createPullRequest(
                    this.env,
                    owner,
                    repo,
                    plan.prTitle,
                    plan.prBody + `\n\n*Generated by Cloudflare Worker MCP*`,
                    branchName,
                    defaultBranch
                );

                return pr.html_url;
            });

            await emit("step_3_exec", "PR Created", "completed", { prUrl });

            return {
                success: true,
                prUrl
            };

        } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            await emit("error", "Workflow Failed", "error", { error: msg });
            console.error("Engineer Workflow Failed:", error);
            return {
                success: false,
                error: msg
            };
        }
    }
}
