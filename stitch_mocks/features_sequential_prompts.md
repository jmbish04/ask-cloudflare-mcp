# Ask Cloudflare Studio - Implementation Runbook

This document acts as the Master Plan for the engineering agent. You are to parse this file, create an internal "Implementation Plan" object, and execute these phases sequentially.

**Global Tech Stack Rules (Apply to ALL steps):**
- **Framework:** React + Vite on Cloudflare Workers.
- **UI:** shadcn/ui, kibo-ui, ai-elements.
- **Theme:** Dark Mode (`bg-zinc-950` / `text-zinc-100`).
- **State:** Zustand for global store.
- **Real-time:** All data features use WebSockets (`src/routes/websocket.ts`).

---

## Phase 1: Core Infrastructure
**Objective:** Set up the "Nervous System" before building UI.

### Step 1.1: Global Store & Types
- **Action:** Create `src/stores/useStudioStore.ts`.
- **Requirements:**
  - Implement slices for: `UserSession`, `ActiveFile`, `TerminalState`, `HealthStatus`, `ChatThreads`.
  - Export TypeScript interfaces matching the backend `SessionDO` state.

### Step 1.2: WebSocket Client Layer
- **Action:** Create `src/api/socket.ts`.
- **Requirements:**
  - Implement a robust `WebSocketClient` class with auto-reconnect.
  - Handle event types: `terminal_output`, `cursor_move`, `health_update`, `workflow_event`.

---

## Phase 2: The Studio Workspace (IDE)
**Objective:** Build the main code editing interface.

### Step 2.1: Main Layout & File Tree
- **Visual Reference:** `./stitch_mocks/live_container_workspace_1.html`
- **Visual Reference:** `./stitch_mocks/live_container_workspace_5.html` (Active Tree)
- **Action:** Build `src/pages/Studio/Workspace.tsx` and `Sidebar.tsx`.
- **Directives:**
  - Use `kibo-ui` **Tree** component for the file explorer.
  - Implement the "Multiplayer Avatar Stack" in the header.
  - Ensure the sidebar is collapsible (Sheet on mobile).

### Step 2.2: The Editor & Tabs
- **Visual Reference:** `./stitch_mocks/live_container_workspace_2.html`
- **Action:** Build `EditorPane.tsx`.
- **Directives:**
  - Implement the Tab Bar exactly as shown in the mock.
  - Integrate `kibo-ui` **CodeBlock** (or Monaco) for the code view.
  - **Crucial:** Connect `ws://api/session/:id/cursor` to render remote user cursors.

### Step 2.3: The Terminal
- **Visual Reference:** `./stitch_mocks/live_container_workspace_12.html`
- **Action:** Build `TerminalPanel.tsx`.
- **Directives:**
  - Wrap `xterm.js` and `xterm-addon-fit`.
  - Style matches the mock (black background, distinct header).
  - Connect strictly to `ws://api/container/:id/terminal`.

---

## Phase 3: Agent Orchestration
**Objective:** Visualize the AI workflow.

### Step 3.1: Orchestration Hub
- **Visual Reference:** `./stitch_mocks/agent_orchestration_hub.html`
- **Action:** Build `src/pages/Studio/Orchestration.tsx`.
- **Directives:**
  - Use `reactflow` or `ai-elements` Canvas.
  - Create custom nodes: `StepNode` (Spinner/Checkmark), `ErrorNode`.
  - Split view: Canvas (Top), Logs (Bottom Left), Chat (Bottom Right).

---

## Phase 4: PRD & Architecture Studio
**Objective:** Split-screen Product vs. Tech view.

### Step 4.1: Split Pane Editor
- **Visual Reference:** `./stitch_mocks/prd_&_architecture_studio_1.html`
- **Visual Reference:** `./stitch_mocks/prd_&_architecture_studio__file_update_with_diff.html`
- **Action:** Build `src/pages/Studio/PRD.tsx`.
- **Directives:**
  - Use `react-resizable-panels` for 50/50 split.
  - Left Pane: **Tiptap** editor. Implement "Ghost Text" decoration for AI suggestions (Green bg).
  - Right Pane: `ai-elements` Chat + `kibo-ui` File Tree (Read-only preview).

---

## Phase 5: Deep Research & Reporting
**Objective:** Long-form reading mode.

### Step 5.1: Reader Mode
- **Visual Reference:** `./stitch_mocks/deep_research__reader_mode_1.html`
- **Visual Reference:** `./stitch_mocks/deep_research__completed_report.html`
- **Action:** Build `src/pages/Research/Reader.tsx`.
- **Directives:**
  - Use `prose prose-invert` for typography.
  - Right Sidebar: List generated assets (downloadable files).

---

## Phase 6: Mobile & Public Access
**Objective:** Mobile triage and public documentation.

### Step 6.1: Mobile Command Feed
- **Visual Reference:** `./stitch_mocks/agent_command__the_feed.html`
- **Visual Reference:** `./stitch_mocks/agent_action__pr_created_(mobile)_1.html`
- **Action:** Build `src/pages/Mobile/CommandFeed.tsx`.
- **Directives:**
  - Use `shadcn` Cards for the feed.
  - Click opens a full-screen Sheet for details.

### Step 6.2: Health Dashboard
- **Action:** Build `src/pages/Public/Health.tsx`.
- **Directives:**
  - Grid of 4 Stats Cards (Total, Pass, Fail, Time).
  - Data Table for results.
  - Connect to `ws://api/health/stream`.
  - "Diagnose" button copies error context to clipboard.

### Step 6.3: Docs & Landing
- **Action:** Build `src/pages/Public/Docs.tsx`.
- **Directives:**
  - Sidebar navigation auto-generated from `src/routes/api.ts`.
  - `cmdk` Search bar.

---

## Final Verification
**Objective:** Ensure complete integration.
- Verify `RequireAuth` wrapper protects private routes.
- Verify all WebSockets auto-reconnect on disconnect.
- Verify Dark Mode is consistent (no white flashes).