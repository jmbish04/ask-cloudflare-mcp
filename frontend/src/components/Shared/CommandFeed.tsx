import React, { useEffect } from 'react';
import { useStudioStore, AgentSession } from '../../stores/useStudioStore';
import { socket } from '../../api/socket';

interface CommandFeedProps {
    mode: 'mobile' | 'desktop';
}

export const CommandFeed: React.FC<CommandFeedProps> = ({ mode }) => {
    const { sessions, updateSession } = useStudioStore();

    useEffect(() => {
        // Listen for real-time session updates
        const handleUpdate = (data: AgentSession) => {
            updateSession(data);
        };

        socket.on('session_update', handleUpdate);
        return () => {
            socket.off('session_update', handleUpdate);
        };
    }, [updateSession]);

    return (
        <div className={`flex flex-col gap-4 ${mode === 'mobile' ? 'w-full' : 'max-w-4xl mx-auto'}`}>
            {/* Filter Tabs (Simplified for Demo) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {['All', 'Active', 'Waiting', 'Completed'].map(filter => (
                    <button key={filter} className="flex h-10 shrink-0 items-center justify-center rounded-lg bg-[#1f2937] hover:bg-white/10 text-white px-4 transition-colors text-sm font-medium first:bg-primary/20 first:text-primary">
                        {filter}
                    </button>
                ))}
            </div>

            {/* Session List */}
            <div className="flex flex-col gap-4">
                {sessions.map((session) => (
                    <div key={session.id} className="flex cursor-pointer items-center gap-4 rounded-lg bg-[#1f2937] px-5 py-4 min-h-[88px] justify-between transition-all hover:ring-2 hover:ring-primary/50">
                        <div className="flex items-center gap-4 w-full">
                            {/* Icon based on session type */}
                            <div className="text-white flex items-center justify-center rounded-lg bg-gray-700 shrink-0 size-12">
                                <span className="material-symbols-outlined text-3xl">
                                    {session.type === 'fix' ? 'engineering' :
                                        session.type === 'research' ? 'search' : 'code'}
                                </span>
                            </div>

                            <div className="flex flex-col justify-center flex-grow">
                                <p className="text-white text-base font-medium line-clamp-2">{session.title}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    {/* Status Badge */}
                                    <div className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 ${session.status === 'running' ? 'bg-blue-500/20' :
                                            session.status === 'completed' ? 'bg-green-500/20' :
                                                'bg-primary/20'
                                        }`}>
                                        <div className={`size-2 rounded-full ${session.status === 'running' ? 'bg-blue-500 animate-pulse' :
                                                session.status === 'completed' ? 'bg-green-500' :
                                                    'bg-primary'
                                            }`}></div>
                                        <p className={`text-xs font-medium ${session.status === 'running' ? 'text-blue-400' :
                                                session.status === 'completed' ? 'text-green-400' :
                                                    'text-primary'
                                            }`}>
                                            {session.status === 'running' ? 'In Progress' :
                                                session.status === 'completed' ? 'Completed' :
                                                    'Waiting'}
                                        </p>
                                    </div>
                                    <p className="text-gray-400 text-xs">·</p>
                                    <p className="text-gray-400 text-xs font-normal">{session.timestamp}</p>
                                </div>
                            </div>
                        </div>
                        <div className="shrink-0 text-gray-500">
                            <span className="material-symbols-outlined">chevron_right</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
