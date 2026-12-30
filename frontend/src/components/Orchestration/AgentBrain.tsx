import React, { useEffect } from 'react';
import { ReactFlow, Background, Controls, Node, Edge, useNodesState, useEdgesState, Handle, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { socket } from '../../api/socket';

// Custom Node Component
const StepNode = ({ data }: { data: { label: string; status: 'pending' | 'active' | 'completed' } }) => {
    const { label, status } = data;

    // Status Styles
    let borderClass = 'border-white/20 bg-white/10';
    let icon = 'pending';
    let iconColor = 'text-white/50';
    let labelColor = 'text-white/50';

    if (status === 'active') {
        borderClass = 'border-2 border-primary bg-primary/20 animate-pulse-glow shadow-[0_0_15px_rgba(37,140,244,0.5)]';
        icon = 'autorenew';
        iconColor = 'text-primary animate-spin';
        labelColor = 'text-white';
    } else if (status === 'completed') {
        borderClass = 'border border-emerald-500/50 bg-emerald-500/10';
        icon = 'check_circle';
        iconColor = 'text-emerald-400';
        labelColor = 'text-emerald-400';
    }

    return (
        <div className={`flex items-center justify-center gap-2.5 rounded-lg px-4 py-2.5 min-w-[150px] transition-all duration-300 ${borderClass}`}>
            <Handle type="target" position={Position.Left} className="!bg-transparent !border-0" />
            <span className={`material-symbols-outlined text-xl ${iconColor}`}>{icon}</span>
            <span className={`font-bold ${labelColor}`}>{label}</span>
            <Handle type="source" position={Position.Right} className="!bg-transparent !border-0" />

            {/* Status Text Overlay (Optional, for stricter visual match) */}
            <div className={`absolute -bottom-6 text-xs font-semibold ${status === 'active' ? 'text-primary' : status === 'completed' ? 'text-emerald-400' : 'text-white/50'}`}>
                {status === 'active' ? 'Active' : status === 'completed' ? 'Completed' : 'Pending'}
            </div>
        </div>
    );
};

const nodeTypes = {
    step: StepNode,
};

// Initial Nodes matching the Mock
const INITIAL_NODES: Node[] = [
    { id: '1', type: 'step', position: { x: 0, y: 0 }, data: { label: 'Scan Repo', status: 'completed' } },
    { id: '2', type: 'step', position: { x: 250, y: 0 }, data: { label: 'Plan Changes', status: 'completed' } },
    { id: '3', type: 'step', position: { x: 500, y: 0 }, data: { label: 'Run Tests', status: 'active' } },
    { id: '4', type: 'step', position: { x: 750, y: 0 }, data: { label: 'Create PR', status: 'pending' } },
];

const INITIAL_EDGES: Edge[] = [
    { id: 'e1-2', source: '1', target: '2', animated: false, style: { stroke: '#10b981', strokeWidth: 2 } },
    { id: 'e2-3', source: '2', target: '3', animated: true, style: { stroke: '#258cf4', strokeWidth: 2 } },
    { id: 'e3-4', source: '3', target: '4', animated: false, style: { stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 } },
];

export const AgentBrain: React.FC = () => {
    // Note: We ignore setNodes/setEdges here for now as they are unused in this mock implementation
    // Ideally we would use them when receiving socket events
    const [nodes, , onNodesChange] = useNodesState(INITIAL_NODES);
    const [edges, , onEdgesChange] = useEdgesState(INITIAL_EDGES);

    // Mock Socket Integration
    useEffect(() => {
        const handleWorkflow = (data: any) => {
            // Logic to update node status based on events would go here
            // e.g., if data.action === 'step_complete', update status
            console.log('Workflow Event:', data);
        };
        socket.on('workflow_event', handleWorkflow);
        return () => {
            socket.off('workflow_event', handleWorkflow);
        };
    }, []);

    return (
        <div className="w-full h-full bg-[#0D151C] border-b border-[#23482f] shadow-lg relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-[#0D151C] to-[#0D151C] pointer-events-none" />

            <div className="absolute top-4 left-6 z-10">
                <h1 className="text-white text-2xl font-bold tracking-tight">The Agent Brain</h1>
                <p className="text-white/60 text-sm">Real-time workflow visualization</p>
            </div>

            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodeTypes={nodeTypes}
                fitView
                className="bg-transparent"
                minZoom={0.5}
                maxZoom={1.5}
            >
                <Background color="#ffffff" gap={20} size={1} className="opacity-[0.05]" />
                <Controls className="bg-white/10 border-white/10 text-white fill-white" />
            </ReactFlow>
        </div>
    );
};
