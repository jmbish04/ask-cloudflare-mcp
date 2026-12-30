import React from 'react';
import { CommandFeed } from '../../components/Shared/CommandFeed';

export const MobileCommandCenter: React.FC = () => {
    return (
        <div className="min-h-screen w-full bg-[#101922] font-display flex flex-col items-center">
            <header className="w-full flex items-center justify-between border-b border-white/10 p-4 sticky top-0 bg-[#101922]/95 backdrop-blur z-10">
                <div className="flex items-center gap-4 text-white">
                    <div className="size-6 text-primary">
                        <span className="material-symbols-outlined">bolt</span>
                    </div>
                    <h1 className="text-white text-xl font-bold tracking-tight">The Feed</h1>
                </div>
                <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-8 bg-primary/20" />
            </header>

            <main className="w-full px-4 py-6 flex-grow">
                <CommandFeed mode="mobile" />
            </main>
        </div>
    );
};
