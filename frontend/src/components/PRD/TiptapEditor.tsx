import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import BubbleMenuExtension from '@tiptap/extension-bubble-menu';
// import { Editor } from '@tiptap/core'; // Removed unused

// Initial Content matching the Mock
const INITIAL_CONTENT = `
<h2>PRD: Vector Search Service</h2>
<p>The service will ingest PDF documents and store embeddings.</p>
<p class="ai-suggestion">We will use Cloudflare Vectorize for storage and Workers AI for embedding generation.</p>
`;

export const TiptapEditor: React.FC = () => {
    const editor = useEditor({
        extensions: [
            StarterKit,
            BubbleMenuExtension,
        ],
        content: INITIAL_CONTENT,
        editorProps: {
            attributes: {
                class: 'prose prose-invert max-w-none text-white/90 leading-relaxed text-lg outline-none',
            },
        },
    });

    if (!editor) {
        return null;
    }

    return (
        <div className="flex flex-col h-full bg-[#1F2937] p-6 overflow-y-auto">
            {/* Header Actions */}
            <div className="flex flex-wrap justify-between gap-3 mb-6">
                <div className="flex flex-col gap-1">
                    <p className="text-white tracking-tight text-3xl font-bold leading-tight">PRD: Vector Search Service</p>
                    <p className="text-white/60 text-sm font-normal leading-normal">Editing</p>
                </div>
                <button className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-9 px-4 bg-white/10 text-white text-sm font-medium leading-normal hover:bg-white/20 transition-colors">
                    <span className="truncate">Share</span>
                </button>
            </div>

            {/* BubbleMenu component removed due to build issues with @tiptap/react types */}

            <EditorContent editor={editor} />

            {/* Custom CSS for Ghost Text Styling */}
            <style>{`
                .ai-suggestion {
                    background-color: rgba(37, 140, 244, 0.2); /* Blue/Primary tint */
                    color: #fff;
                    padding: 0.2em 0.4em;
                    border-radius: 0.25rem;
                    border: 1px dashed rgba(37, 140, 244, 0.5);
                }
                /* Hardcode the mock suggestion style for the initial content */
                .ProseMirror p:nth-child(3) {
                     background-color: rgba(19, 236, 91, 0.2); /* Green tint from mock */
                     color: #13ec5b;
                     padding: 1rem;
                     border-radius: 0.5rem;
                }
            `}</style>

            {/* History Section (Static Mock) */}
            <div className="border-t border-white/10 pt-4 mt-8">
                <h4 className="text-sm font-bold text-white mb-3">History</h4>
                <div className="flex flex-col gap-4 text-sm">
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 size-5 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center mt-0.5">
                            <span className="material-symbols-outlined text-sm">auto_awesome</span>
                        </div>
                        <div className="flex-1">
                            <p className="text-white/80"><span className="font-semibold text-white">AI Agent</span> proposed "Use R2 for storage and a custom model for embeddings."</p>
                            <p className="text-xs text-white/50">2 days ago</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
