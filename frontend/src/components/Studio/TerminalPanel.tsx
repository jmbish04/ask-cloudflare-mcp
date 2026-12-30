import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';
import { useStudioStore } from '../../stores/useStudioStore';
import { socket } from '../../api/socket';

export const TerminalPanel: React.FC = () => {
    const { activeContainerId, isTerminalConnected, setTerminalStatus } = useStudioStore();
    const terminalRef = useRef<HTMLDivElement>(null);
    const xtermRef = useRef<Terminal | null>(null);

    useEffect(() => {
        if (!terminalRef.current) return;

        const term = new Terminal({
            theme: {
                background: '#101d14', // Matching Mock bg-[#101d14] or bg-black/20
                foreground: '#ffffff',
                cursor: '#13ec5b', // Primary color
            },
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 14,
            cursorBlink: true,
            convertEol: true,
        });

        const fitAddon = new FitAddon();
        term.loadAddon(fitAddon);
        term.open(terminalRef.current);
        fitAddon.fit();

        xtermRef.current = term;

        // Resize observer
        const resizeObserver = new ResizeObserver(() => fitAddon.fit());
        resizeObserver.observe(terminalRef.current);

        // Terminal -> Socket
        term.onData(data => {
            if (isTerminalConnected && activeContainerId) {
                socket.send('terminal_input', { container: activeContainerId, input: data });
            }
        });

        // Welcome message
        term.writeln('\x1b[32mWelcome to Ask Cloudflare Studio Terminal\x1b[0m');
        term.write('$ ');

        return () => {
            term.dispose();
            resizeObserver.disconnect();
        };
    }, []);

    // Socket -> Terminal
    useEffect(() => {
        const handleOutput = (data: any) => {
            xtermRef.current?.write(data);
        };

        socket.on('terminal_output', handleOutput);

        // If we have an active container, try to connect (logic handled in store/socket really, but we can trigger it)
        if (activeContainerId) {
            setTerminalStatus(true);
            socket.send('terminal_init', { container: activeContainerId });
        }

        return () => {
            socket.off('terminal_output', handleOutput);
        };
    }, [activeContainerId, isTerminalConnected]);

    return (
        <div className="flex flex-col h-64 shrink-0 border-t border-[#23482f] bg-[#101d14]">
            <div className="flex items-center justify-between border-b border-[#23482f] px-4 py-1.5 shrink-0">
                <p className="text-xs font-bold text-white/50 tracking-widest">TERMINAL</p>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-1.5 text-white/70 hover:text-white text-xs px-2 py-1 rounded hover:bg-white/10 transition-colors" onClick={() => xtermRef.current?.clear()}>
                        <span className="material-symbols-outlined text-sm">delete</span>
                        Clear
                    </button>
                    <button className="flex items-center gap-1.5 text-white/70 hover:text-white text-xs px-2 py-1 rounded hover:bg-white/10 transition-colors">
                        <span className="material-symbols-outlined text-sm">refresh</span>
                        Restart Container
                    </button>
                </div>
            </div>
            <div className="grow overflow-hidden relative pl-2" ref={terminalRef}>
                {/* XTerm mounts here */}
            </div>
        </div>
    );
};
