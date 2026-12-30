import React from 'react';
import { CommandFeed } from '../../components/Shared/CommandFeed';

export const Dashboard: React.FC = () => {
    return (
        <div className="h-full w-full bg-[#101922] font-display flex flex-col overflow-y-auto p-8">
            <h1 className="text-3xl font-bold text-white mb-8">Mission Control</h1>

            <div className="grid grid-cols-12 gap-8">
                {/* Main Feed */}
                <div className="col-span-8">
                    <h2 className="text-xl font-semibold text-white mb-4">Active Sessions</h2>
                    <CommandFeed mode="desktop" />
                </div>

                {/* Sidebar Widgets (Mocked) */}
                <div className="col-span-4 flex flex-col gap-6">
                    <div className="bg-[#1f2937] rounded-lg p-6 border border-white/5">
                        <h3 className="text-lg font-medium text-white mb-4">System Status</h3>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="size-2 rounded-full bg-green-500"></div>
                            <span className="text-white/80 text-sm">All Systems Operational</span>
                        </div>
                    </div>

                    <div className="bg-[#1f2937] rounded-lg p-6 border border-white/5">
                        <h3 className="text-lg font-medium text-white mb-4">Quick Actions</h3>
                        <button className="w-full py-2 bg-primary text-white font-bold rounded-lg mb-2">New Workflow</button>
                        <button className="w-full py-2 bg-white/10 text-white font-bold rounded-lg">View Analytics</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
