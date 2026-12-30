import React from 'react';
import { useStudioStore } from '../../stores/useStudioStore';
import { Tree, FileNode } from '../UI/FileTree';

// Mock data for the tree
const MOCK_FILE_TREE: FileNode[] = [
    {
        id: 'src',
        name: 'src',
        type: 'folder',
        children: [
            {
                id: 'src/components',
                name: 'components',
                type: 'folder',
                children: []
            },
            { id: 'src/utils.ts', name: 'utils.ts', type: 'file' },
            { id: 'src/api.ts', name: 'api.ts', type: 'file' },
        ]
    },
    { id: 'package.json', name: 'package.json', type: 'file' },
];

export const Sidebar: React.FC = () => {
    const { user, setActiveFile } = useStudioStore();

    return (
        <aside className="flex flex-col w-64 bg-[#102216]/50 border-r border-[#23482f] p-4 shrink-0 h-full">
            <div className="flex flex-col gap-4 h-full">
                {/* Header / Avatar Stack */}
                <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-white/50 tracking-widest">EXPLORER</p>
                    <div className="flex items-center -space-x-2">
                        {/* Current User */}
                        <div className="overflow-visible">
                            <div className="bg-center bg-no-repeat aspect-square bg-cover border-[#102216] bg-[#23482f] text-[#92c9a4] rounded-full flex items-center justify-center size-6 border-2"
                                title={user?.name || "You"}
                            >
                                {user?.avatar ? <img src={user.avatar} className="w-full h-full rounded-full" /> : (user?.name?.[0] || "U")}
                            </div>
                        </div>
                        {/* Mock Other Users for Visuals */}
                        <div className="overflow-visible">
                            <div className="bg-center bg-no-repeat aspect-square bg-cover border-[#102216] bg-[#23482f] text-[#92c9a4] rounded-full flex items-center justify-center size-6 border-2 text-xs">
                                +2
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <div className="relative">
                    <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-white/40" style={{ fontSize: '18px' }}>search</span>
                    <input
                        className="w-full bg-black/20 border border-[#23482f] rounded-md h-8 pl-8 pr-16 text-sm placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 text-white"
                        placeholder="Search files..."
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <kbd className="font-sans font-medium text-xs bg-white/10 text-white/50 px-1.5 py-0.5 rounded">⌘ F</kbd>
                    </div>
                </div>

                {/* File Tree */}
                <nav className="flex flex-col gap-1 text-sm text-white/80 font-mono mt-2 grow overflow-auto">
                    {/* 
              Using kibo-ui Tree if available. 
              API Assumption: <Tree data={...} onSelect={...} /> 
           */}
                    <Tree
                        data={MOCK_FILE_TREE}
                        onSelect={(node: any) => {
                            if (node.type === 'file') setActiveFile(node.id);
                        }}
                        className="text-white/80"
                    />
                </nav>
            </div>
        </aside>
    );
};
