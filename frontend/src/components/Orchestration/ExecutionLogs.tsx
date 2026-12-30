import React, { useEffect, useRef, useState } from 'react';
import { socket } from '../../api/socket';

type LogEntry = {
    id: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
    timestamp: string;
};

// Mock Initial Logs
const INITIAL_LOGS: LogEntry[] = [
    { id: '1', text: '[vitest] Running tests...', type: 'info', timestamp: '10:00:01' },
    { id: '2', text: 'PASS: components/Button.test.js (1.2s)', type: 'success', timestamp: '10:00:02' },
    { id: '3', text: 'PASS: utils/formatters.test.js (0.8s)', type: 'success', timestamp: '10:00:03' },
    { id: '4', text: 'PASS: hooks/useUser.test.js (0.5s)', type: 'success', timestamp: '10:00:03' },
    { id: '5', text: 'Running: services/api.test.js', type: 'info', timestamp: '10:00:04' },
];

export const ExecutionLogs: React.FC = () => {
    const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    useEffect(() => {
        const handleLog = (data: any) => {
            // Expecting data to be a string or object.
            const text = typeof data === 'string' ? data : JSON.stringify(data);
            const newLog: LogEntry = {
                id: crypto.randomUUID(),
                text,
                type: 'info', // TODO: Parse colors/types from text
                timestamp: new Date().toLocaleTimeString()
            };
            setLogs(prev => [...prev, newLog]);
        };

        // Listen to terminal_output or a dedicated log channel
        socket.on('terminal_output', handleLog);
        return () => {
            socket.off('terminal_output', handleLog);
        };
    }, []);

    return (
        <div className="flex flex-col h-full bg-[#0D151C] border-r border-[#23482f] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#23482f]">
                <h2 className="text-white text-lg font-bold">Live Execution Logs</h2>
                <div className="flex gap-2">
                    <button className="p-1.5 rounded-md hover:bg-white/10 text-white/50 hover:text-white transition-colors">
                        <span className="material-symbols-outlined text-sm">download</span>
                    </button>
                    <button className="p-1.5 rounded-md hover:bg-white/10 text-white/50 hover:text-white transition-colors" onClick={() => setLogs([])}>
                        <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                </div>
            </div>

            {/* Log Content */}
            <div className="flex-1 overflow-auto p-4 font-mono text-sm space-y-1" ref={scrollRef}>
                {logs.map(log => (
                    <div key={log.id} className="flex gap-3 hover:bg-white/5 p-0.5 rounded px-2">
                        <span className="text-white/30 text-xs select-none shrink-0 w-16">{log.timestamp}</span>
                        <span className={`break-all ${log.type === 'success' ? 'text-emerald-400' :
                                log.type === 'error' ? 'text-red-400' :
                                    log.type === 'warning' ? 'text-yellow-400' :
                                        'text-white/80'
                            }`}>
                            {/* Simple parsing of common test output strings for color */}
                            {log.type === 'success' && <span className="font-bold mr-2">PASS</span>}
                            {log.text.replace('PASS: ', '')}
                        </span>
                    </div>
                ))}

                {/* Typing Cursor to indicate liveliness */}
                <div className="flex gap-3 px-2">
                    <span className="text-white/30 text-xs shrink-0 w-16"></span>
                    <span className="w-2 h-4 bg-primary animate-pulse inline-block align-middle mt-0.5"></span>
                </div>
            </div>
        </div>
    );
};
