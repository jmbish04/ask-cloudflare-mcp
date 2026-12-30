import React, { useEffect, useState } from 'react';
import { socket } from '../../api/socket';

type ActivityItem = {
    id: string;
    icon: string;
    iconColor: string; // Tailwind class
    bgClass: string;
    title: string;
    description: string;
    isSpinner?: boolean;
};

const INITIAL_ACTIVITIES: ActivityItem[] = [
    {
        id: '1',
        icon: 'play_circle',
        iconColor: 'text-primary',
        bgClass: 'bg-primary/20',
        title: 'Workflow started by @aiden',
        description: 'Task: "Refactor Button component"',
    },
    {
        id: '2',
        icon: 'code',
        iconColor: 'text-emerald-400',
        bgClass: 'bg-emerald-500/20',
        title: 'Code analysis complete',
        description: 'Identified 3 files to modify.',
    },
    {
        id: '3',
        icon: 'rule',
        iconColor: 'text-emerald-400',
        bgClass: 'bg-emerald-500/20',
        title: 'Tests passed',
        description: 'All 14 tests completed successfully.',
    },
    {
        id: '4',
        icon: 'progress_activity',
        iconColor: 'text-white/70',
        bgClass: 'bg-white/10',
        title: 'I am now preparing the Pull Request...',
        description: 'Generating title and description.',
        isSpinner: true
    }
];

export const ActivityStream: React.FC = () => {
    const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);

    useEffect(() => {
        const handleEvent = (data: any) => {
            // Mock Activity Data Structure
            if (data.type === 'activity') {
                const newActivity: ActivityItem = {
                    id: crypto.randomUUID(),
                    icon: data.icon || 'info',
                    iconColor: data.iconColor || 'text-white/70',
                    bgClass: data.bgClass || 'bg-white/10',
                    title: data.title || 'Event',
                    description: data.description || '',
                    isSpinner: data.isSpinner || false
                };
                setActivities(prev => [...prev, newActivity]);
            }
        };

        socket.on('workflow_event', handleEvent);
        return () => {
            socket.off('workflow_event', handleEvent);
        };
    }, []);

    return (
        <div className="flex flex-col h-full bg-[#0D151C] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#23482f]">
                <h2 className="text-white text-lg font-bold">Activity Stream</h2>
            </div>

            {/* Stream Content */}
            <div className="flex-1 overflow-auto p-6 space-y-6">
                {activities.map((item, index) => (
                    <div key={item.id} className={`flex items-start gap-4 ${index === activities.length - 1 ? 'opacity-100' : 'opacity-80'}`}>
                        <div className={`flex-shrink-0 size-10 rounded-full flex items-center justify-center ${item.bgClass}`}>
                            <span className={`material-symbols-outlined text-xl ${item.iconColor} ${item.isSpinner ? 'animate-spin' : ''}`}>
                                {item.icon}
                            </span>
                        </div>
                        <div>
                            <p className="text-white font-medium">{item.title}</p>
                            <p className="text-white/50 text-sm mt-0.5">{item.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
