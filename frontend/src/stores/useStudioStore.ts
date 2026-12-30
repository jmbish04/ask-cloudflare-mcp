import { create } from 'zustand';

export interface AgentSession {
    id: string;
    title: string;
    status: 'running' | 'completed' | 'waiting' | 'failed';
    type: string; // 'fix', 'research', 'task', etc.
    timestamp: string; // ISO string or relative like "2m ago"
}

interface StudioState {
    // Session
    sessionId: string | null;
    user: { id: string; name: string; avatar?: string } | null;

    // Global Feed / Sessions
    sessions: AgentSession[];

    // Workspace
    activeFile: string | null; // Path to current file
    openFiles: string[];       // List of tabs
    explorerOpen: boolean;

    // Terminal
    activeContainerId: string | null;
    isTerminalConnected: boolean;

    // Actions
    setSession: (sessionId: string, user: StudioState['user']) => void;
    setActiveFile: (path: string | null) => void;
    toggleExplorer: () => void;
    setTerminalStatus: (connected: boolean) => void;

    // Feed Actions
    setSessions: (sessions: AgentSession[]) => void;
    updateSession: (session: AgentSession) => void;
}

export const useStudioStore = create<StudioState>((set) => ({
    sessionId: null,
    user: null,
    sessions: [
        // Mock Initial Data matching "The Feed" HTML for visual verification
        { id: '1', title: 'Fix: Syntax Error in worker.ts', status: 'waiting', type: 'fix', timestamp: '2m ago' },
        { id: '2', title: 'Research: Best practices for React state management', status: 'running', type: 'research', timestamp: '15m ago' },
        { id: '3', title: 'Refactor: User authentication flow', status: 'completed', type: 'task', timestamp: '1h ago' },
    ],
    activeFile: null,
    openFiles: [],
    explorerOpen: true,
    activeContainerId: null,
    isTerminalConnected: false,

    setSession: (sessionId, user) => set({ sessionId, user }),
    setActiveFile: (path) => set((state) => ({
        activeFile: path,
        openFiles: path && !state.openFiles.includes(path)
            ? [...state.openFiles, path]
            : state.openFiles
    })),
    toggleExplorer: () => set((state) => ({ explorerOpen: !state.explorerOpen })),
    setTerminalStatus: (connected) => set({ isTerminalConnected: connected }),

    setSessions: (sessions) => set({ sessions }),
    updateSession: (updatedSession) => set((state) => ({
        sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s)
    }))
}));
