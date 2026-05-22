"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import Link from "next/link";

function timeAgo(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function DocCard({ doc, role, onDelete }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete(e) {
    e.preventDefault();
    if (!confirm(`Delete "${doc.title}"? This cannot be undone.`)) return;
    setDeleting(true);
    await fetch(`/api/documents/${doc.id}`, { method: "DELETE" });
    onDelete(doc.id);
  }

  return (
    <Link
      href={`/docs/${doc.id}`}
      className="group block bg-white border border-surface-border rounded-xl p-4 hover:border-brand-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className={`mt-0.5 flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
            role === "owner" ? "bg-brand-100 text-brand-600" : "bg-blue-100 text-blue-600"
          }`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-ink truncate group-hover:text-brand-600 transition-colors">
              {doc.title}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                role === "owner"
                  ? "bg-surface-raised text-ink-muted"
                  : "bg-blue-50 text-blue-600"
              }`}>
                {role === "owner" ? "Owned" : `Shared by ${doc.owner?.name || "someone"}`}
              </span>
              {role === "owner" && doc.shares?.length > 0 && (
                <span className="text-xs text-ink-faint">
                  · {doc.shares.length} collaborator{doc.shares.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <span className="text-xs text-ink-faint">{timeAgo(doc.updatedAt || doc.createdAt)}</span>
          {role === "owner" && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="opacity-0 group-hover:opacity-100 ml-1 p-1 rounded text-ink-faint hover:text-red-500 hover:bg-red-50 transition-all"
              title="Delete document"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function DashboardClient({ user, ownedDocs, sharedDocs }) {
  const router = useRouter();
  const [owned, setOwned] = useState(ownedDocs);
  const [shared, setShared] = useState(sharedDocs);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef();

  async function handleCreate() {
    setCreating(true);
    const res = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Untitled Document" }),
    });
    const doc = await res.json();
    setCreating(false);
    router.push(`/docs/${doc.id}`);
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setUploading(true);

    const form = new FormData();
    form.append("file", file);

    const res = await fetch("/api/documents/new/upload", { method: "POST", body: form });
    const data = await res.json();
    setUploading(false);
    fileRef.current.value = "";

    if (!res.ok) {
      setUploadError(data.error || "Upload failed");
      return;
    }

    router.push(`/docs/${data.document.id}`);
  }

  function handleDelete(docId) {
    setOwned((prev) => prev.filter((d) => d.id !== docId));
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-56 bg-ink text-white flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand-500 rounded-md flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-bold text-sm">CollabDocs</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          <div className="px-2 py-1.5 rounded-lg bg-white/10 text-sm font-medium flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            All Documents
          </div>
        </nav>

        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="w-6 h-6 rounded-full bg-brand-500 flex items-center justify-center text-xs font-bold">
              {user.name?.[0]?.toUpperCase() || "?"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium truncate">{user.name}</p>
              <p className="text-xs text-white/50 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full mt-1 text-xs text-white/50 hover:text-white/80 text-left px-2 py-1 rounded transition-colors"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-ink">Documents</h1>
              <p className="text-sm text-ink-muted mt-0.5">
                {owned.length} owned · {shared.length} shared with you
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Upload button */}
              <label className={`cursor-pointer inline-flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg border border-surface-border bg-white hover:bg-surface-raised transition-colors ${uploading ? "opacity-60 pointer-events-none" : ""}`}>
                <svg className="w-4 h-4 text-ink-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                {uploading ? "Importing…" : "Import file"}
                <input ref={fileRef} type="file" accept=".txt,.md,.docx" className="hidden" onChange={handleUpload} />
              </label>

              <button
                onClick={handleCreate}
                disabled={creating}
                className="inline-flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white text-sm font-semibold px-3 py-2 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
                {creating ? "Creating…" : "New document"}
              </button>
            </div>
          </div>

          {uploadError && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
              {uploadError}
            </div>
          )}

          {/* Owned documents */}
          <section className="mb-8">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-faint mb-3">
              My Documents ({owned.length})
            </h2>
            {owned.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-surface-border rounded-xl">
                <svg className="w-10 h-10 text-ink-faint mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-ink-muted text-sm font-medium">No documents yet</p>
                <p className="text-ink-faint text-xs mt-1">Create a new document or import a file to get started</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {owned.map((doc) => (
                  <DocCard key={doc.id} doc={doc} role="owner" onDelete={handleDelete} />
                ))}
              </div>
            )}
          </section>

          {/* Shared documents */}
          {shared.length > 0 && (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-faint mb-3">
                Shared with me ({shared.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shared.map((doc) => (
                  <DocCard key={doc.id} doc={doc} role="viewer" onDelete={() => {}} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
