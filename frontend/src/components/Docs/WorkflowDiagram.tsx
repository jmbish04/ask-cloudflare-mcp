import React, { useMemo } from 'react';
import { ReactFlow, Background, Controls, Node, Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

interface WorkflowDiagramProps {
    type: 'research' | 'engineer';
}

export const WorkflowDiagram: React.FC<WorkflowDiagramProps> = ({ type }) => {
    // Static Nodes definition based on type
    const nodes: Node[] = useMemo(() => {
        if (type === 'research') {
            return [
                { id: '1', position: { x: 50, y: 50 }, data: { label: 'Start: User Query' }, type: 'input', style: { borderRadius: '8px', background: '#333', color: '#fff', border: '1px solid #555' } },
                { id: '2', position: { x: 50, y: 150 }, data: { label: 'Brainstorm (LLM)' }, style: { borderRadius: '8px', background: '#258cf4', color: '#fff', border: '1px solid #1a6bb5' } },
                { id: '3', position: { x: 50, y: 250 }, data: { label: 'Gather Intel (Docs/Vectorize)' }, style: { borderRadius: '8px', background: '#333', color: '#fff', border: '1px solid #555' } },
                { id: '4', position: { x: 50, y: 350 }, data: { label: 'Synthesize Report' }, style: { borderRadius: '8px', background: '#333', color: '#fff', border: '1px solid #555' } },
                { id: '5', position: { x: 50, y: 450 }, data: { label: 'Save to KV/D1' }, type: 'output', style: { borderRadius: '8px', background: '#10b981', color: '#fff', border: '1px solid #059669' } },
            ];
        } else {
            return [
                { id: '1', position: { x: 50, y: 50 }, data: { label: 'Start: User Request' }, type: 'input', style: { borderRadius: '8px', background: '#333', color: '#fff', border: '1px solid #555' } },
                { id: '2', position: { x: 50, y: 150 }, data: { label: 'Check GitHub Permissions' }, style: { borderRadius: '8px', background: '#333', color: '#fff', border: '1px solid #555' } },
                { id: '3', position: { x: 50, y: 250 }, data: { label: 'Plan & Generate Code' }, style: { borderRadius: '8px', background: '#258cf4', color: '#fff', border: '1px solid #1a6bb5' } },
                { id: '4', position: { x: 50, y: 350 }, data: { label: 'Git Ops (Commit/Push/PR)' }, type: 'output', style: { borderRadius: '8px', background: '#10b981', color: '#fff', border: '1px solid #059669' } },
            ];
        }
    }, [type]);

    const edges: Edge[] = useMemo(() => [
        { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#555' } },
        { id: 'e2-3', source: '2', target: '3', animated: true, style: { stroke: '#555' } },
        { id: 'e3-4', source: '3', target: '4', animated: true, style: { stroke: '#555' } },
        { id: 'e4-5', source: '4', target: '5', animated: true, style: { stroke: '#555' } }, // Simple linear flow for now
    ].slice(0, nodes.length - 1), [nodes]);

    return (
        <div style={{ height: '500px', width: '100%', borderRadius: '12px', border: '1px solid #333', backgroundColor: '#111' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                fitView
                zoomOnScroll={false}
                proOptions={{ hideAttribution: true }}
            >
                <Background color="#222" gap={16} />
                <Controls className="bg-white/10 text-white border-none" />
            </ReactFlow>
        </div>
    );
};
