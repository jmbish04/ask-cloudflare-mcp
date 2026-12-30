import React from 'react';

// Mock Data for the Architecture Tree
const ARCHITECTURE_TREE = [
    {
        type: 'folder', name: 'src', color: 'text-yellow-400', children: [
            {
                type: 'folder', name: 'ai', color: 'text-yellow-400', children: [
                    { type: 'file', name: 'gemini.ts', color: 'text-blue-400' },
                    { type: 'file', name: 'health.ts', color: 'text-blue-400', badge: 'New', badgeColor: 'bg-primary' },
                ]
            },
            {
                type: 'folder', name: 'db', color: 'text-yellow-400', children: [
                    { type: 'file', name: 'schema.ts', color: 'text-blue-400' },
                    { type: 'file', name: 'health.ts', color: 'text-blue-400', badge: 'New', badgeColor: 'bg-primary' },
                ]
            },
            { type: 'file', name: 'index.ts', color: 'text-blue-400' },
            { type: 'file', name: 'AGENTS.md', color: 'text-blue-400', badge: 'Updated', badgeColor: 'bg-blue-500' },
        ]
    },
];

const TreeNode = ({ node, level = 0 }: { node: any, level?: number }) => {
    return (
        <div style={{ paddingLeft: `${level * 1.5}rem` }} className="flex flex-col">
            <div className="flex items-center gap-2 py-1">
                <span className={`material-symbols-outlined text-base ${node.color}`}>
                    {node.type === 'folder' ? 'folder' : 'description'}
                </span>
                <span className="text-white/80">{node.name}</span>
                {node.badge && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full text-white ml-2 ${node.badgeColor}`}>
                        {node.badge}
                    </span>
                )}
            </div>
            {node.children && node.children.map((child: any, idx: number) => (
                <TreeNode key={idx} node={child} level={level + 1} />
            ))}
        </div>
    );
};

export const ArchitecturePreview: React.FC = () => {
    return (
        <div className="flex flex-col h-full bg-[#1F2937] overflow-y-auto p-6 font-mono text-sm">
            <p className="text-white text-lg font-semibold mb-4 font-display">Live Architecture Preview</p>
            <div className="space-y-1">
                {ARCHITECTURE_TREE.map((node, idx) => (
                    <TreeNode key={idx} node={node} />
                ))}
            </div>

            {/* Syncing Indicator */}
            <div className="mt-8 flex items-center gap-2 bg-[#2d3748] text-white/80 text-xs px-3 py-1.5 rounded-full border border-white/10 w-fit">
                <span className="material-symbols-outlined animate-spin text-sm text-blue-400">sync</span>
                <span>Syncing Requirements to Code...</span>
            </div>
        </div>
    );
};
