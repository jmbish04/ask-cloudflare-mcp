import React from 'react';
import { Sidebar } from '../../components/Studio/Sidebar';
import { EditorPane } from '../../components/Studio/EditorPane';
import { TerminalPanel } from '../../components/Studio/TerminalPanel';
import { useStudioStore } from '../../stores/useStudioStore';

export const Workspace: React.FC = () => {
    // We could use toggles from store for sidebar visibility
    const { explorerOpen } = useStudioStore();

    return (
        <div className="flex flex-col h-screen bg-[#102216] text-white overflow-hidden font-display">
            {/* Header */}
            <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#23482f] px-6 py-2 shrink-0 bg-[#102216]">
                <div className="flex items-center gap-4 text-white">
                    <span className="material-symbols-outlined text-primary text-xl">aod</span>
                    <h2 className="text-white text-base font-bold leading-tight tracking-[-0.015em]">Live Container Workspace</h2>
                </div>
                <div className="flex flex-1 justify-center items-center gap-6 text-sm font-medium">
                    <a href="#" className="text-white/80 hover:text-white transition-colors">File</a>
                    <a href="#" className="text-white/80 hover:text-white transition-colors">Edit</a>
                    <a href="#" className="text-white/80 hover:text-white transition-colors">View</a>
                    <a href="#" className="text-white/80 hover:text-white transition-colors">Terminal</a>
                    <a href="#" className="text-white/80 hover:text-white transition-colors">Help</a>
                </div>
                <div className="flex items-center gap-4">
                    <button className="flex items-center justify-center rounded-lg h-8 w-8 bg-transparent hover:bg-white/10 transition-colors">
                        <span className="material-symbols-outlined text-white/80">settings</span>
                    </button>
                    <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-8 bg-primary/20 border border-primary/50">
                        {/* Current User Avatar Placeholder */}
                    </div>
                </div>
            </header>

            {/* Main Area */}
            <div className="flex grow overflow-hidden">
                {explorerOpen && <Sidebar />}

                <main className="flex flex-col flex-1 bg-[#101d14] overflow-hidden">
                    <EditorPane />
                    <TerminalPanel />
                </main>
            </div>
        </div>
    );
};
