# Submission

## What's Included

| File / Folder          | Description                                              |
|------------------------|----------------------------------------------------------|
| `src/`                 | Full Next.js application source                          |
| `prisma/`              | Database schema and seed script                          |
| `__tests__/`           | Automated tests (20 assertions, all passing)            |
| `README.md`            | Local setup, test accounts, deployment guide            |
| `ARCHITECTURE.md`      | Design decisions and tradeoff reasoning                 |
| `AI_WORKFLOW.md`       | AI tools used, what was changed/rejected, verification  |
| `SUBMISSION.md`        | This file                                               |
| `.env.example`         | Environment variable template                           |
| `package.json`         | Dependencies and scripts                                |

## Live Deployment
URL: `https://collab-docs-56o0dqfy1-ankur5.vercel.app/`

## Test Accounts
| Email               | Password    |
|---------------------|-------------|
| alice@example.com   | password123 |
| bob@example.com     | password123 |
| charlie@example.com | password123 |

To demonstrate sharing: log in as Alice, open "Welcome to CollabDocs", click Share.
Bob already has access — log in as Bob to see it under "Shared with me".

## Walkthrough Video
URL: `[LOOM_URL]`

---

## What's Working
- Document creation, rename, delete
- Rich text editing: bold, italic, underline, strikethrough, H1/H2/H3, bullet lists, numbered lists
- Auto-save with status indicator (debounced 800ms)
- File import: .txt, .md, .docx → new editable document
- Sharing: share by email, revoke access, owner vs. viewer distinction
- View-only mode for shared documents
- Dashboard: owned vs. shared sections with collaborator counts
- Persistence: all data survives refresh

## What's Incomplete / Intentionally Cut
- Real-time collaboration (WebSockets) — architectural complexity beyond scope
- Inline Markdown formatting preservation in .md imports (bold/italic not parsed, just plain text)
- PDF export
- Document version history

## What I'd Build Next (2–4 More Hours)
1. Editor permissions on shares (viewer vs. editor role)
2. Real-time presence indicators via Supabase Realtime
3. Document version history with restore
4. Full Markdown inline formatting in .md imports
5. Export to Markdown / PDF
