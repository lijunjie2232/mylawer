---
title: Web UI Guide
description: Using the React + Material UI web interface for legal consultations.
---

The Law Assistant Web UI (built with React 19, Vite, and Material UI) provides a full-featured chat workspace with real-time agent tracing, file attachment analysis, and session persistence.

## Authentication & Sessions

- **Guest & Authenticated Modes**: You can start chatting immediately or sign up / log in via the sidebar (`POST /api/user/signup`, `POST /api/user/login`).
- **Session Persistence**: Logged-in users get persistent chat history stored in PostgreSQL (`/api/chat/sessions`), replayed with full reasoning and tool-call timelines via `GET /api/chat/sessions/:sessionId/events`.
- **Account Management**: Manage your session, toggle Light/Dark mode, log out, or permanently delete your account (`DELETE /api/user/delete`) from the sidebar.
- *Note*: Admin user-management endpoints (`/api/admin/*`) are available via the REST API and Swagger UI (`/docs`).

## Chat Workspace Features

### 1. Real-Time SSE Streaming & Agent Trace
- Responses stream live via `POST /api/legal/query/stream`.
- Collapsible **Reasoning** blocks and **Tool Call / Result** cards show each `legal-mcp`, `webmcp`, and `read_uploaded_file` step along with duration and status.
- Use the header's detail toggle (`詳細表示`) and expand/collapse-all buttons to inspect or minimize traces.
- Each completed turn displays timing, step count, tool call count, and token usage.

### 2. File Attachments (Text & Embedded-Text PDF)
- Click the attachment button or drag and drop up to 5 files per message (default max 10 MiB each).
- Supported formats: plain text / structured text (`.txt`, `.md`, `.csv`, `.json`, `.xml`, `.html`, `.yaml`, `.log`, etc. with UTF-8/UTF-16/Shift_JIS/EUC-JP detection) and embedded-text `.pdf` files.
- Files upload with progress and cancel support to `POST /api/attachments/upload`; large files are summarized inline and searchable on demand by the agent via `read_uploaded_file`.

### 3. Stop, Continue, Retry & Message Queue
- **Stop (`Esc` or Stop button)**: Cleanly aborts an in-progress generation.
- **Continue / Retry**: Interrupted or failed turns offer **Continue** (`continue: true`) to resume from the LangGraph checkpoint or **Retry** (`retry: true`) without duplicating the user message.
- **Edit & Resend / Copy**: Copy or edit previous user messages to re-submit.
- **QueueDock**: Submitting a message while the assistant is still streaming queues it for the next turn, with options to edit, remove, or **Send Now** (aborts current stream and sends immediately).
- **Turn Navigator Rail**: On desktop screens with multiple turns, jump directly to any turn from the right-edge rail.

### 4. Dynamic Model Switching
- Select any enabled model from the composer dropdown (populated dynamically from `GET /models`, respecting `ALLOW_MODELS` and `DEFAULT_MODEL`).
