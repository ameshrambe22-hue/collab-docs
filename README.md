# CollabDocs

A lightweight collaborative document editor built for the Ajaia AI-Native Assessment.

Live deployment: `[DEPLOY_URL]`

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Framework  | Next.js 14 (App Router)           |
| Editor     | Tiptap v2                         |
| Auth       | NextAuth.js v4 (JWT + Credentials)|
| Database   | Prisma ORM + SQLite (local)       |
| Styling    | Tailwind CSS                      |
| Deployment | Vercel + Supabase Postgres (prod) |

---

## Quick Start (Local)

**Requirements:** Node.js 18+

```bash
# 1. Clone and install
git clone <repo-url>
cd collab-docs
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env — the defaults work for local SQLite

# 3. Set up the database
npm run db:setup
# This runs: prisma db push + seed (creates 3 users + sample docs)

# 4. Start dev server
npm run dev
# Open http://localhost:3000
```

### Test Accounts

| Email               | Password    | Notes                          |
|---------------------|-------------|--------------------------------|
| alice@example.com   | password123 | Has 2 owned docs, 1 shared    |
| bob@example.com     | password123 | Has 1 owned doc                |
| charlie@example.com | password123 | No docs (clean slate to test) |

> "Welcome to CollabDocs" is pre-shared from Alice to Bob — log in as Bob to see a shared document.

---

## Features

### Document Editing
- Create and rename documents
- Rich text: **bold**, *italic*, underline, ~~strikethrough~~
- Headings (H1, H2, H3), bullet lists, numbered lists
- Auto-save with debounce (800ms after last keystroke)
- View-only mode for shared documents

### File Upload
Supports: `.txt`, `.md`, `.docx` (max 5MB)

Upload from the dashboard — files are parsed and imported as new editable documents:
- `.txt` → plain paragraphs
- `.md` → headings and paragraphs parsed from Markdown
- `.docx` → text extracted via `mammoth`, imported as paragraphs

### Sharing
- Share any owned document with another registered user by email
- Revoke access at any time
- Dashboard shows "Owned" vs "Shared with me" sections
- Shared documents are read-only for collaborators

### Persistence
- All documents and shares stored in SQLite (local) or Postgres (production)
- Tiptap content serialized as JSON for lossless round-trips
- Sessions persisted via NextAuth JWT

---

## Running Tests

```bash
npm test
```

Tests cover: title validation, share validation, Tiptap content validation, file upload validation.

---

## Production Deployment (Vercel + Supabase)

1. Create a free Supabase project → get `DATABASE_URL` (postgres connection string)
2. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`
3. Push to GitHub → import in Vercel
4. Set environment variables in Vercel:
   - `DATABASE_URL` — your Supabase postgres URL
   - `NEXTAUTH_SECRET` — run `openssl rand -base64 32`
   - `NEXTAUTH_URL` — your Vercel deployment URL
5. Add a build command: `prisma generate && next build`
6. After first deploy, run seed: `node prisma/seed.js` locally against the prod DB

---

## Supported File Types

| Type  | Behavior                              |
|-------|---------------------------------------|
| .txt  | Imported as plain paragraphs          |
| .md   | # H1, ## H2, ### H3 parsed; rest as paragraphs |
| .docx | Text extracted via mammoth            |

PDF, images, and other types are **not** supported and will show a clear error.

---

## What's Not Included (Intentional Scope Cuts)

- Real-time collaboration (WebSockets / CRDTs) — scoped out; would add next
- Comment threads
- Document version history
- Email notifications for shares
- Role-based permissions (viewer vs editor) — all shares are view-only
- Full Markdown rendering in .md imports (inline bold/italic not parsed)

See `ARCHITECTURE.md` for prioritization reasoning.
