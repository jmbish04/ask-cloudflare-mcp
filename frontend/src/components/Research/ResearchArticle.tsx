import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MOCK_MARKDOWN = `
# The Architecture of Modern Web Applications

This report delves into the architecture of modern web applications, focusing on the use of serverless functions and stateful objects for building robust, scalable systems.

## Chapter 1: Understanding Durable Objects

Durable Objects provide a single-threaded storage model that ensures consistency. Unlike traditional databases, they guarantee that only one instance of an object is active at any time.

Key features include:
- **Transactional Storage API**: Guarantees atomic writes.
- **Global Uniqueness**: One instance worldwide.
- **WebSockets Support**: Ideal for real-time apps.

## Chapter 2: Implementation Details

To implement a Durable Object, you must first define a class that exports a fetch handler.

\`\`\`typescript
export class ChatRoom {
  state: DurableObjectState
  constructor(state, env) {
    this.state = state;
  }
}
\`\`\`

## Conclusion

Serverless functions combined with stateful entities like Durable Objects offer a powerful paradigm for modern web development.
`;

export const ResearchArticle: React.FC = () => {
    return (
        <article className="prose prose-invert max-w-none prose-headings:font-serif prose-p:text-[#E5E5E5] prose-a:text-primary prose-code:text-primary/90 prose-code:bg-[#1C1C1C] prose-code:p-1 prose-code:rounded">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {MOCK_MARKDOWN}
            </ReactMarkdown>
        </article>
    );
};
