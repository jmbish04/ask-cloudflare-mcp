import { useStudioStore } from './stores/useStudioStore';
import { socket } from './api/socket';

console.log('Verifying Phase 1 Infrastructure...');

// 1. Verify Store
try {
    const initialState = useStudioStore.getState();
    console.log('Store Initialized:', initialState);

    // Test action
    useStudioStore.getState().setSession('test-session-id', { id: 'user-1', name: 'Test User' });
    const updatedState = useStudioStore.getState();

    if (updatedState.sessionId === 'test-session-id' && updatedState.user?.name === 'Test User') {
        console.log('✅ Store actions working correctly.');
    } else {
        console.error('❌ Store actions failed.');
        process.exit(1);
    }
} catch (e) {
    console.error('❌ Store verification failed:', e);
    process.exit(1);
}

// 2. Verify Socket Class
try {
    if (socket && typeof socket.connect === 'function' && typeof socket.on === 'function') {
        console.log('✅ WebSocketClient instantiated correctly.');
    } else {
        console.error('❌ WebSocketClient instantiation failed.');
        process.exit(1);
    }
} catch (e) {
    console.error('❌ Socket verification failed:', e);
    process.exit(1);
}

console.log('🎉 Phase 1 Infrastructure Verified!');
