import { Hono } from 'hono';
import { BrowserTool } from '../mcp/tools/browser';
import { Env } from '../../types';

const app = new Hono<{ Bindings: Env }>();

app.post('/:sessionId/export/pdf', async (c) => {
    const sessionId = c.req.param('sessionId');

    // In a real app, we would fetch the Markdown/HTML content from KV/D1 using sessionId
    // For this implementation, we will mock the content or accept it in the body.
    // Let's accept content in body for flexibility, or fallback to a default report if not provided.
    let content = "";
    try {
        const body = await c.req.json();
        content = body.html || body.markdown; // Simple handling
    } catch (e) {
        // use default mock report if no body
        content = `
        <html>
          <body style="font-family: sans-serif; padding: 40px;">
            <h1>Deep Research Report: ${sessionId}</h1>
            <p>This is a generated PDF report for session ${sessionId}.</p>
            <p>Content would go here...</p>
          </body>
        </html>`;
    }

    // Wrap markdown in basic HTML if needed (skipped for now, assuming HTML passed or simple text)
    if (!content.trim().startsWith('<html')) {
        // Convert markdown to HTML (simple replacement for demo) or wrap text
        content = `
        <html>
            <head>
                <style>
                    body { font-family: 'Helvetica', 'Arial', sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
                    h1 { color: #222; border-bottom: 2px solid #eee; padding-bottom: 10px; }
                    h2 { color: #444; margin-top: 30px; }
                    code { background: #f4f4f4; padding: 2px 5px; border-radius: 3px; font-family: monospace; }
                    pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
                </style>
            </head>
            <body>
                ${content}
            </body>
        </html>
        `;
    }

    try {
        const browserTool = new BrowserTool(c.env);
        // We need a way to pass HTML content to the PDF generator. 
        // The existing `browserTool.pdf(url)` takes a URL.
        // We can use a data URL `data:text/html,` but it has limits.
        // Alternatively, we use `setContent` if exposed, or we create a temporary page.
        // Looking at `BrowserTool.ts`, it launches puppeteer. We can extend it or use it directly here if we export the logic.
        // But `BrowserTool` encapsulates `getBrowser`.
        // Let's extend `BrowserTool` or add a method `pdfFromHtml`? 
        // OR: use data URI. `data:text/html;charset=utf-8,${encodeURIComponent(content)}`

        const dataUrl = `data:text/html;charset=utf-8,${encodeURIComponent(content)}`;
        const pdfBuffer = await browserTool.pdf(dataUrl);

        return new Response(pdfBuffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="report-${sessionId}.pdf"`,
            },
        });
    } catch (error: any) {
        console.error("PDF Generation Error:", error);
        return c.json({ error: "Failed to generate PDF: " + error.message }, 500);
    }
});

export default app;
