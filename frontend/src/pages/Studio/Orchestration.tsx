import React from 'react';
import { AgentBrain } from '../../components/Orchestration/AgentBrain';
import { ExecutionLogs } from '../../components/Orchestration/ExecutionLogs';
import { ActivityStream } from '../../components/Orchestration/ActivityStream';

export const Orchestration: React.FC = () => {
    return (
        <div className="flex flex-col h-screen bg-[#101922] font-display">
            {/* Top Half: Agent Brain */}
            <div className="h-1/2 min-h-[400px]">
                <AgentBrain />
            </div>

            {/* Bottom Half: Panels */}
            <div className="flex-1 h-1/2 min-h-[300px] grid grid-cols-1 lg:grid-cols-2 border-t border-[#23482f]">
                <ExecutionLogs />
                <ActivityStream />
            </div>
        </div>
    );
};
