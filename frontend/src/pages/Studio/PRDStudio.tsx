import React from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { TiptapEditor } from '../../components/PRD/TiptapEditor';
import { ArchitecturePreview } from '../../components/PRD/ArchitecturePreview';

export const PRDStudio: React.FC = () => {
    return (
        <div className="h-screen w-full bg-[#101922] text-white flex flex-col font-display overflow-hidden">
            {/* Main App Header reused from Layout or Custom */}
            <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-white/10 px-6 py-3 bg-[#111827] shrink-0">
                <div className="flex items-center gap-4 text-white">
                    <span className="material-symbols-outlined text-primary text-xl">architecture</span>
                    <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em]">PRD & Architecture Studio</h2>
                </div>
                <div className="flex items-center gap-4">
                    {/* Mock User */}
                    <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-8 bg-primary/20 border border-primary/50"></div>
                </div>
            </header>

            <PanelGroup direction="horizontal" className="flex-1">
                {/* Left Panel: PRD Editor */}
                <Panel defaultSize={50} minSize={30}>
                    <TiptapEditor />
                </Panel>

                <PanelResizeHandle className="w-1 bg-white/10 hover:bg-primary transition-colors cursor-col-resize" />

                {/* Right Panel: Chat & Architecture */}
                <Panel defaultSize={50} minSize={30}>
                    <div className="flex flex-col h-full bg-[#1F2937]">
                        {/* Top: Chat (Mocked for now as per plan, reusing strict visual from mock) */}
                        <div className="flex-1 border-b border-white/10 p-6 overflow-y-auto h-1/2">
                            <p className="text-white text-lg font-semibold mb-4">AI Chat</p>
                            <div className="flex flex-col gap-4 text-sm">
                                <div className="flex justify-end">
                                    <p className="bg-blue-600/30 text-blue-300 rounded-lg p-3 max-w-sm">Make sure every module has health checks.</p>
                                </div>
                                <div>
                                    <p className="bg-white/10 text-white rounded-lg p-3 max-w-sm">I've updated the Architecture section and am generating the folder structure now.</p>
                                </div>
                            </div>
                        </div>

                        {/* Bottom: Architecture Preview */}
                        <div className="flex-1 h-1/2 overflow-hidden">
                            <ArchitecturePreview />
                        </div>
                    </div>
                </Panel>
            </PanelGroup>
        </div>
    );
};
