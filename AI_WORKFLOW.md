# AI Workflow Note

## Tools Used
- **Claude (Sonnet)** — primary coding assistant
- **GitHub Copilot** — in-editor autocomplete for boilerplate

---

## Where AI Materially Sped Up My Work

**1. Tiptap configuration boilerplate**
Setting up Tiptap with the correct extension imports, editor config, and `onUpdate` wiring typically requires reading 3-4 pages of docs. AI produced a working starting point in one shot. I verified the output against the Tiptap v2 docs and adjusted the `StarterKit.configure()` options to avoid duplicate extension conflicts (a common gotcha AI missed initially).

**2. Prisma schema and seed**
AI generated the full schema and seed script including the `@@unique` constraint on `DocumentShare`. I cross-checked the syntax and corrected the `upsert` where clause for the compound unique key (`documentId_userId`), which AI got wrong on first pass.

**3. NextAuth JWT callbacks**
The `jwt` and `session` callback pattern for propagating `user.id` into the session is repetitive and error-prone. AI got it right immediately. I verified the token flow by checking the NextAuth docs and testing login → session inspection.

**4. Tailwind CSS utility classes**
Bulk of layout CSS was AI-assisted. I specified the visual design (sidebar, card grid, modal) and AI generated the class composition. I tweaked spacing, hover states, and color choices to match the intended design system.

---

## What I Changed or Rejected

**Rejected: AI suggested using `@auth/prisma-adapter`**
The Prisma adapter would require a full NextAuth DB schema (Account, Session, VerificationToken tables). For credentials-only auth with JWT strategy, this is unnecessary complexity. I replaced it with a plain `authorize()` callback and removed the adapter entirely.

**Changed: Auto-save debounce logic**
AI initially put the debounce inside the `useEditor` `onUpdate` callback using `setTimeout` directly. This leaked timer handles on re-renders. I refactored to a `useRef` for the timer and a `useCallback` with stable deps to prevent stale closures.

**Changed: Upload API route**
AI's first version read the file twice (once for size check, once for content). Since `Request.formData()` streams, the second read would fail. I restructured to read once and validate from the already-read buffer.

**Rejected: AI suggested storing Tiptap content as a JSON column**
SQLite doesn't have a native JSON column type — it's just stored as TEXT. Prisma's `Json` type requires PostgreSQL. I kept it as `String` with explicit JSON serialization/deserialization, which works across both providers.

---

## How I Verified Correctness

- **Auth flow**: manually tested login with correct/incorrect credentials; verified `session.user.id` in API routes
- **Sharing**: logged in as Alice, shared with Bob, logged in as Bob, confirmed shared doc appears in dashboard
- **Editor**: spot-checked bold/italic/underline/headings/lists; verified content round-trips through save/reload
- **File upload**: tested .txt, .md, and a real .docx file; verified content appears in editor
- **Tests**: ran `npm test` — all 20 assertions pass

---

## Reflection

AI was most valuable for **scaffold generation** (getting from 0 to 60% on any given file) and **repetitive patterns** (CRUD route structure, Tailwind class composition). It saved roughly 2-3 hours of boilerplate time.

The areas requiring the most human judgment: architecture decisions (JWT vs DB sessions, SQLite vs JSON columns), debugging subtle React hook issues, and ensuring the UX felt coherent rather than just functional. AI tends to produce working code that doesn't consider edge cases like concurrent saves or re-render-safe timer refs — those required active review.
