import React from 'react';

export interface FileNode {
    id: string;
    name: string;
    type: 'file' | 'folder';
    children?: FileNode[];
}

interface TreeProps {
    data: FileNode[];
    onSelect?: (node: FileNode) => void;
    className?: string;
}

const TreeNode: React.FC<{ node: FileNode; level: number; onSelect?: (node: FileNode) => void }> = ({ node, level, onSelect }) => {
    const [isOpen, setIsOpen] = React.useState(true);

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (node.type === 'folder') {
            setIsOpen(!isOpen);
        } else {
            onSelect?.(node);
        }
    };

    return (
        <div>
            <div
                className="flex items-center gap-1.5 py-1 px-2 hover:bg-white/5 cursor-pointer rounded select-none"
                style={{ paddingLeft: `${level * 12 + 8}px` }}
                onClick={handleClick}
            >
                {node.type === 'folder' && (
                    <span className="material-symbols-outlined text-[16px] text-white/40">
                        {isOpen ? 'expand_more' : 'chevron_right'}
                    </span>
                )}
                {node.type === 'file' && <span className="w-4" />} {/* Spacer */}

                <span className={`material-symbols-outlined text-[16px] ${node.type === 'folder' ? 'text-blue-400' : 'text-gray-400'}`}>
                    {node.type === 'folder' ? 'folder' : 'description'}
                </span>

                <span className="truncate">{node.name}</span>
            </div>

            {node.type === 'folder' && isOpen && node.children && (
                <div>
                    {node.children.map(child => (
                        <TreeNode key={child.id} node={child} level={level + 1} onSelect={onSelect} />
                    ))}
                </div>
            )}
        </div>
    );
};

export const Tree: React.FC<TreeProps> = ({ data, onSelect, className }) => {
    return (
        <div className={`flex flex-col select-none ${className}`}>
            {data.map(node => (
                <TreeNode key={node.id} node={node} level={0} onSelect={onSelect} />
            ))}
        </div>
    );
};
