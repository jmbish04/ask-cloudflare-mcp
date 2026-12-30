import React from 'react';

export const TableOfContents: React.FC = () => {
    return (
        <aside className="sticky top-0 pt-16 opacity-60 hover:opacity-100 transition-opacity">
            <div className="flex flex-col gap-4 py-4">
                <div className="flex flex-col gap-2 text-sm">
                    <a className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/20 text-primary font-medium cursor-pointer">Introduction</a>
                    <a className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-[#90adcb] font-medium cursor-pointer">Chapter 1: Understanding DOs</a>
                    <a className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-[#90adcb] font-medium cursor-pointer">Chapter 2: Implementation</a>
                    <a className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-[#90adcb] font-medium cursor-pointer">Conclusion</a>
                </div>
            </div>
        </aside>
    );
};
