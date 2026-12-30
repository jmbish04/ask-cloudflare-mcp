import React, { useState, useEffect } from 'react';
import { useStudioStore } from '../../stores/useStudioStore';
import { setApiKey } from '../../utils/api';

export const ApiKeyInput: React.FC = () => {
    const [key, setKey] = useState('');
    // const { user, setSession } = useStudioStore(); // commented out unused
    useStudioStore(); // Ensure store is initialized if needed, or remove completely. 
    // Actually, we don't need the store here if we just set cookies.
    // I will remove the hook call.

    useEffect(() => {
        // Read from cookie on load
        const match = document.cookie.match(new RegExp('(^| )cf_worker_key=([^;]+)'));
        if (match) setKey(match[2]);
    }, []);

    const handleSave = () => {
        document.cookie = `cf_worker_key=${key}; path=/; max-age=31536000; SameSite=Strict`;
        setApiKey(key); // The other pages read the key from here
        // In a real app, validate key or update store "isAuthed" state
        // For now, we simulate "User Logged In"
        // setSession('demo-session', { id: 'dev', name: 'Developer', avatar: '' }); 
        alert('API key saved in this browser');
        window.location.reload(); // Reload to refresh Scalar with new key
    };

    return (
        <div className="flex items-center gap-2 bg-[#1f2937] p-2 rounded-lg border border-white/10 max-w-sm">
            <span className="material-symbols-outlined text-gray-400">key</span>
            <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="Enter WORKER_API_KEY"
                className="bg-transparent border-none text-white text-sm focus:ring-0 placeholder:text-gray-500 flex-1 min-w-0"
            />
            <button
                onClick={handleSave}
                className="text-xs bg-primary/20 text-primary px-3 py-1 rounded hover:bg-primary/30 font-bold transition-colors"
            >
                Save
            </button>
        </div>
    );
};
