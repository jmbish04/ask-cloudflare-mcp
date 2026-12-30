import React from 'react';
import { useParams } from 'react-router-dom';
import { CommandFeed } from '../../components/Shared/CommandFeed';

export const PublicShare: React.FC = () => {
    const { shareId } = useParams();

    return (
        <div className="min-h-screen w-full bg-[#101922] font-display flex flex-col items-center">
            <header className="w-full p-4 border-b border-white/10 bg-[#101922]">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <h1 className="text-white text-lg font-bold">Shared View: {shareId}</h1>
                    <span className="px-2 py-1 bg-white/10 text-white/60 text-xs rounded uppercase tracking-wider">Read Only</span>
                </div>
            </header>

            <main className="w-full max-w-4xl px-4 py-8 flex-grow">
                <div className="bg-[#1f2937]/50 rounded-xl p-8 border border-white/5 text-center mb-8">
                    <h2 className="text-2xl font-bold text-white mb-2">Project Updates</h2>
                    <p className="text-white/60">Follow the latest autonomous agent activities for this project.</p>
                </div>

                {/* Reusing CommandFeed in Read-Only context (effectively same as desktop view here) */}
                <CommandFeed mode="desktop" />
            </main>
        </div>
    );
};
