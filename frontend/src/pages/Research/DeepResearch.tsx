import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ResearchArticle } from '../../components/Research/ResearchArticle';
import { TableOfContents } from '../../components/Research/TableOfContents';
import { ResearchAppendix } from '../../components/Research/ResearchAppendix';

export const DeepResearch: React.FC = () => {
    const { sessionId } = useParams(); // URL params
    const [isExporting, setIsExporting] = useState(false);

    const handleExportPDF = async () => {
        setIsExporting(true);
        try {
            // For demo, we are sending current simplified HTML. In production, send proper MD/HTML or just the ID.
            const content = `<h1>Deep Research Report</h1><p>Demo Content for Session ${sessionId || 'Unknown'}</p>`;

            const response = await fetch(`/api/research/${sessionId || 'session-123'}/export/pdf`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ html: content })
            });

            if (!response.ok) throw new Error('Export failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `report-${sessionId || 'draft'}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
        } catch (error) {
            console.error('Failed to export PDF:', error);
            alert('Failed to export PDF');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="flex min-h-screen w-full flex-col bg-[#101922] font-display text-[#E5E5E5]">
            <header className="sticky top-0 z-20 flex items-center justify-between whitespace-nowrap border-b border-[#223649] bg-[#101922]/80 px-6 py-3 backdrop-blur-sm">
                <div className="flex items-center gap-4">
                    <span className="material-symbols-outlined text-white text-2xl">science</span>
                    <h2 className="text-white text-lg font-bold">Deep Research</h2>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleExportPDF}
                        disabled={isExporting}
                        className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-[#1C1C1C] text-white text-sm font-bold border border-[#223649] hover:bg-[#223649] transition-colors disabled:opacity-50"
                    >
                        {isExporting ? <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span> : <span className="truncate">Export PDF</span>}
                    </button>
                    <button className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold">
                        <span className="truncate">Ask Follow-up</span>
                    </button>
                </div>
            </header>

            <div className="flex-grow container mx-auto px-6">
                <div className="grid grid-cols-12 gap-8">
                    <div className="col-span-3">
                        <TableOfContents />
                    </div>

                    <main className="col-span-6 py-16">
                        <div className="bg-[#111111] rounded-lg p-8">
                            <ResearchArticle />
                        </div>
                    </main>

                    <div className="col-span-3">
                        <ResearchAppendix />
                    </div>
                </div>
            </div>
        </div>
    );
};
