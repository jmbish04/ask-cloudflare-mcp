declare module 'kibo-ui' {
    export interface FileNode {
        id: string;
        name: string;
        type: 'file' | 'folder';
        children?: FileNode[];
    }

    export const Tree: React.FC<{
        data: FileNode[];
        onSelect: (node: FileNode) => void;
        className?: string;
    }>;

    export const CodeBlock: React.FC<{
        code: string;
        language: string;
        theme?: string;
        className?: string;
    }>;
}
