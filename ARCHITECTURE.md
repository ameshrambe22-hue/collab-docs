# Architecture Note

## What I Prioritized and Why

### Core Editing First
The editing experience is the heart of any document tool. I chose **Tiptap v2** over alternatives (Quill, Slate, ProseMirror raw) because it provides a mature, extensible ProseMirror wrapper with first-class React support. Tiptap's JSON document model is stable, schema-validated, and serializes cleanly to a single string column — no complex DB schema needed for content.

### Simplest Auth That Works
Rather than building full user registration, I seeded three accounts and used **NextAuth with JWT strategy**. This eliminates session DB overhead (no adapter needed), keeps the deployment to a single env variable (`NEXTAUTH_SECRET`), and fully demonstrates the sharing model without building out a signup flow that isn't being evaluated.

### SQLite Locally, Postgres in Production
Prisma supports both providers via a single schema file (one line change). SQLite means zero infrastructure for reviewers running locally — `npm run db:setup` is the entire setup. For Vercel deployment, switching to Supabase Postgres is documented and requires no code changes.

### Server Components for Data, Client for Interactivity
The dashboard and editor pages are **server components** that fetch directly from Prisma (no API round-trip on load). The editor toolbar, share modal, and file upload are client components. This follows Next.js App Router best practices: server components handle auth checks and initial data, client components handle user interaction.

---

## Data Model

```
User          — id, email, name, passwordHash
Document      — id, title, content (JSON string), ownerId, timestamps
DocumentShare — documentId + userId (unique pair), createdAt
```

The sharing model is intentionally simple: a many-to-many join between documents and users. Access control is checked at both the API and page level — if a user is neither the owner nor in `DocumentShare`, the API returns 404 (not 403, to avoid information leakage about document existence).

---

## File Upload Strategy

Files are processed server-side:
- `.txt` / `.md` — read as UTF-8 text, split by lines, converted to Tiptap JSON nodes
- `.docx` — `mammoth` extracts raw text, then same paragraph conversion

I chose **import-as-new-document** over attaching files to existing docs. This felt more product-natural: users import a draft to continue editing, rather than attaching a binary blob.

---

## Auto-Save Design

Saves are debounced 800ms after the last keystroke — fast enough to feel responsive, slow enough to avoid hammering the API on every keypress. The save status (`Saving…` / `Saved` / `Save failed`) is shown in the header. Only document owners trigger saves; shared viewers' editor is in read-only mode.

---

## What I'd Add With Another 2–4 Hours

1. **Role-based sharing** — viewer vs. editor permissions (one enum column on `DocumentShare`)
2. **Real-time presence** — WebSocket channel per document showing who's viewing (Supabase Realtime or Pusher)
3. **Version history** — append-only `DocumentRevision` table, allow restore
4. **Export to Markdown** — serialize Tiptap JSON to Markdown via `@tiptap/pm` utilities
5. **Search** — full-text search across document titles and content
