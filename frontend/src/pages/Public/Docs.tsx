import React, { useEffect, useState } from 'react';
import { ApiReferenceReact } from '@scalar/api-reference-react';
import '@scalar/api-reference-react/style.css';
import { ApiKeyInput } from '../../components/Docs/ApiKeyInput';
import { WorkflowDiagram } from '../../components/Docs/WorkflowDiagram';

export const Docs: React.FC = () => {
    const [apiKey, setApiKey] = useState('');

    useEffect(() => {
        const match = document.cookie.match(new RegExp('(^| )cf_worker_key=([^;]+)'));
        if (match) setApiKey(match[2]);
    }, []);

    return (
        <div className="flex h-screen bg-[#101922] text-[#E5E5E5] font-display overflow-hidden">
            {/* Sidebar Navigation */}
            <div className="w-64 border-r border-white/10 p-6 flex flex-col gap-6 overflow-y-auto shrink-0 bg-[#0b1116]">
                <div>
                    <h1 className="text-xl font-bold text-white mb-2">Ask Cloudflare</h1>
                    <p className="text-sm text-white/60">Developer Portal</p>
                </div>

                <nav className="flex flex-col gap-2">
                    <a href="#intro" className="block py-2 px-3 rounded hover:bg-white/5 text-sm font-medium">Introduction</a>
                    <a href="#workflows" className="block py-2 px-3 rounded hover:bg-white/5 text-sm font-medium">Workflows</a>
                    <a href="#api" className="block py-2 px-3 rounded hover:bg-white/5 text-sm font-medium">API Reference</a>
                </nav>

                <div className="mt-auto mb-6">
                    <p className="text-xs font-bold text-white/50 mb-2 font-mono">OPENAPI SCHEMA</p>
                    <div className="flex gap-2 text-xs">
                        <a href="/docs" target="_blank" className="bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded text-white/80 transition-colors">Docs</a>
                        <a href="/openapi.json" target="_blank" className="bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded text-white/80 transition-colors">JSON</a>
                        <a href="/openapi.yaml" target="_blank" className="bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded text-white/80 transition-colors">YAML</a>
                    </div>
                </div>

                <div>
                    <p className="text-xs font-bold text-white/50 mb-2 font-mono">AUTHENTICATION</p>
                    <ApiKeyInput />
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto scroll-smooth">
                {/* Introduction */}
                <section id="intro" className="max-w-4xl mx-auto p-12">
                    <h1 className="text-4xl font-bold text-white mb-6">Ask Cloudflare MCP</h1>
                    <p className="text-lg leading-relaxed text-white/80 mb-4">
                        Ask Cloudflare MCP is an Agentic IDE backend designed to supercharge Cloudflare Workers development.
                        It uses Cloudflare Workers AI to analyze your code, fix bugs, and ensure governance compliance, all triggered via simple natural language or automated workflows.
                    </p>

                    <div className="grid grid-cols-2 gap-6 mt-8">
                        <div className="p-6 rounded-xl bg-[#1f2937] border border-white/5">
                            <h3 className="text-lg font-bold text-white mb-2">Deep Research</h3>
                            <p className="text-sm text-white/60">Autonomous agents that research docs, analyze code, and synthesize implementation plans.</p>
                        </div>
                        <div className="p-6 rounded-xl bg-[#1f2937] border border-white/5">
                            <h3 className="text-lg font-bold text-white mb-2">Self-Healing Code</h3>
                            <p className="text-sm text-white/60">Detect bugs and have the Engineer Agent fix them automatically with Git integration.</p>
                        </div>
                    </div>
                </section>

                {/* Workflows */}
                <section id="workflows" className="max-w-4xl mx-auto p-12 border-t border-white/10">
                    <h2 className="text-3xl font-bold text-white mb-8">System Architecture</h2>

                    <div className="mb-12">
                        <h3 className="text-xl font-semibold text-white mb-4">Deep Research Workflow</h3>
                        <p className="text-white/60 mb-6">This workflow handles complex queries by breaking them down into search terms, gathering intelligence from Docs and Codebases, and formatting a report.</p>
                        <WorkflowDiagram type="research" />
                    </div>

                    <div>
                        <h3 className="text-xl font-semibold text-white mb-4">Engineer (GitOps) Workflow</h3>
                        <p className="text-white/60 mb-6">The Engineer agent safely modifies code by checking permissions, planning changes, and creating Pull Requests.</p>
                        <WorkflowDiagram type="engineer" />
                    </div>
                </section>

                {/* API Reference (Scalar) */}
                <section id="api" className="border-t border-white/10 bg-[#0b1116] min-h-[800px]">
                    <div className="p-12 pb-0">
                        <h2 className="text-3xl font-bold text-white mb-2">API Reference</h2>
                        <p className="text-white/60">Interactive API documentation powered by Scalar.</p>
                    </div>

                    <div className="scalar-wrapper">
                        <ApiReferenceReact
                            configuration={{
                                spec: { url: '/api/doc' },
                                theme: 'deepSpace',
                                authentication: {
                                    preferredSecurityScheme: 'ApiKeyAuth',
                                    // @ts-ignore
                                    apiKey: {
                                        token: apiKey
                                    }
                                },
                                hideDownloadButton: true,
                                darkMode: true,
                            }}
                        />
                    </div>
                </section>
            </div>
        </div>
    );
};
