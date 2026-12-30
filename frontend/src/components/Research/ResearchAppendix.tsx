import React from 'react';

export const ResearchAppendix: React.FC = () => {
    return (
        <aside className="sticky top-0 pt-16">
            <div className="bg-[#1C1C1C] rounded-lg p-4 border border-[#223649]/50">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">Appendix</h3>
                    <button className="flex items-center justify-center h-8 w-8 rounded-lg text-[#90adcb] hover:bg-white/10">
                        <span className="material-symbols-outlined text-xl">menu_open</span>
                    </button>
                </div>
                <div className="flex flex-col gap-4">
                    <div>
                        <h4 className="text-sm font-bold text-[#90adcb] mb-2">Generated Files</h4>
                        <ul className="flex flex-col gap-1 text-sm">
                            <li className="flex items-center gap-2 p-2 rounded-md hover:bg-white/5 cursor-pointer text-[#E5E5E5]">
                                <span className="material-symbols-outlined text-base text-primary">code</span>
                                <span className="font-mono">durable-object-class.ts</span>
                            </li>
                            <li className="flex items-center gap-2 p-2 rounded-md hover:bg-white/5 cursor-pointer text-[#E5E5E5]">
                                <span className="material-symbols-outlined text-base text-primary">description</span>
                                <span className="font-mono">wrangler.toml</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </aside>
    );
};
