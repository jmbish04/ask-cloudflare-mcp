type StudioEvent = 'terminal_output' | 'cursor_move' | 'workflow_event' | 'health_update' | 'session_update';

export class WebSocketClient {
    private ws: WebSocket | null = null;
    private url: string;
    private listeners: Map<string, Function[]> = new Map();

    constructor(url: string) {
        this.url = url;
    }

    connect() {
        this.ws = new WebSocket(this.url);
        this.ws.onmessage = (e) => {
            try {
                const msg = JSON.parse(e.data);
                // Handle standard "WSMessage" envelope from backend
                // Backend sends { type: string, data: any }
                if (msg.type && this.listeners.has(msg.type)) {
                    this.listeners.get(msg.type)?.forEach(cb => cb(msg.data));
                } else if (msg.type === 'error') {
                    console.error('WebSocket Error from server:', msg.data);
                }
            } catch (err) {
                console.error('Failed to parse WebSocket message:', err);
            }
        };
        this.ws.onclose = () => {
            console.log('WebSocket closed, reconnecting in 3s...');
            setTimeout(() => this.connect(), 3000); // Auto-reconnect
        };
        this.ws.onopen = () => {
            console.log('WebSocket connected');
        };
        this.ws.onerror = (err) => {
            console.error('WebSocket error:', err);
        }
    }

    on(event: StudioEvent, callback: Function) {
        if (!this.listeners.has(event)) this.listeners.set(event, []);
        this.listeners.get(event)?.push(callback);
    }

    off(event: StudioEvent, callback: Function) {
        if (!this.listeners.has(event)) return;
        const filtered = this.listeners.get(event)?.filter(cb => cb !== callback) || [];
        this.listeners.set(event, filtered);
    }

    send(type: string, payload: any) {
        if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type, data: payload }));
        } else {
            console.warn('WebSocket not open, cannot send message:', type);
        }
    }
}

// Singleton instance
// Use explicit URL or fallback to localhost dev server port
export const socket = new WebSocketClient(import.meta.env.VITE_WS_URL || 'ws://localhost:8787/websocket');
