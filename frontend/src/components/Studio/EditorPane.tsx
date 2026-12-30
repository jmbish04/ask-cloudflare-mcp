import React, { useEffect, useState } from 'react';
import { useStudioStore } from '../../stores/useStudioStore';
import { socket } from '../../api/socket';
// import { CodeBlock } from 'kibo-ui'; 
const CodeBlock = ({ code, className }: { code: string, className?: string, language?: string, theme?: string }) => (
    <pre className={`p-4 rounded-md bg-black/20 ${className}`}>{code}</pre>
);

export const EditorPane: React.FC = () => {
    const { activeFile, openFiles } = useStudioStore();
    const [cursors, setCursors] = useState<Record<string, { line: number, ch: number, user: string }>>({});

    // Mock content for verification
    const fileContent = `function calculateSum(a: number, b: number): number {
  return a + b;
}

// AI Agent is highlighting this block
console.log('Starting calculation...');

const result = calculateSum(5, 10);

console.log(\`The final result is: \${result}\`);

// Hayden is editing this line`;

    useEffect(() => {
        // Listen for cursor moves
        const handleCursor = (data: any) => {
            setCursors(prev => ({ ...prev, [data.userId]: data.position }));
        };

        socket.on('cursor_move', handleCursor);
        return () => {
            socket.off('cursor_move', handleCursor);
        };
    }, []);

    return (
        <div className="flex flex-col grow bg-[#101d14] overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-[#23482f] px-2 shrink-0">
                {openFiles.length === 0 && <div className="py-2 px-4 text-white/50 text-sm italic">No open files</div>}

                {openFiles.map(file => (
                    <div
                        key={file}
                        className={`flex items-center gap-2 border-b-2 py-2 px-4 cursor-pointer ${activeFile === file ? 'border-b-primary text-white' : 'border-b-transparent text-white/60 hover:text-white'}`}
                    >
                        <span className="material-symbols-outlined text-base text-primary">description</span>
                        <p className="text-sm font-medium leading-normal">{file.split('/').pop()}</p>
                        {activeFile === file && (
                            <div className="flex items-center gap-1 ml-2">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                                </span>
                                <p className="text-xs text-primary">Live</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Code View */}
            <div className="p-4 overflow-auto font-mono text-sm relative grow bg-[#101d14]">
                {/* Ghost Cursors Layer */}
                {/* Ideally this is overlayed on the CodeBlock coordinates, but for now we place them absolutely based on simple line height approx for the mock */}
                {Object.entries(cursors).map(([userId, pos]) => (
                    <div
                        key={userId}
                        className="absolute text-xs font-sans bg-purple-400 text-white px-2 py-0.5 rounded-t-md rounded-br-md z-10 pointer-events-none transition-all duration-300"
                        style={{ top: `${pos.line * 24 + 10}px`, left: `${pos.ch * 8 + 16}px` }}
                    >
                        {userId}
                    </div>
                ))}

                {/* Mock cursors if empty for visual verification */}
                {Object.keys(cursors).length === 0 && (
                    <>
                        <div className="absolute top-10 left-4 text-xs font-sans bg-blue-500 text-white px-2 py-0.5 rounded-t-md rounded-br-md z-10 pointer-events-none">AI Agent</div>
                        <div className="absolute top-[228px] left-[260px] text-xs font-sans bg-purple-400 text-white px-2 py-0.5 rounded-t-md rounded-br-md z-10 pointer-events-none">Hayden</div>
                    </>
                )}

                <CodeBlock
                    code={fileContent}
                    language="typescript"
                    theme="dark" // assuming theme support
                    className="text-white/80 bg-transparent"
                />
            </div>
        </div>
    );
};
