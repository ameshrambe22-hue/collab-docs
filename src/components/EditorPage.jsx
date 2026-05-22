"use client";
import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import dynamic from "next/dynamic";
import ShareModal from "./ShareModal";

const TiptapEditor = dynamic(() => import("./TiptapEditor"), { ssr: false });

export default function EditorPage({ doc: initialDoc, role, user }) {
  const router = useRouter();
  const [doc, setDoc] = useState(initialDoc);
  const [title, setTitle] = useState(initialDoc.title);
  const [saveStatus, setSaveStatus] = useState("idle"); // idle | saving | saved | error
  const [editingTitle, setEditingTitle] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const saveTimer = useRef(null);
  const titleInputRef = useRef(null);

  const isOwner = role === "owner";

  const saveContent = useCallback(
    async (content) => {
      if (!isOwner) return;
      setSaveStatus("saving");
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        try {
          const res = await fetch(`/api/documents/${doc.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content }),
          });
          if (res.ok) setSaveStatus("saved");
          else setSaveStatus("error");
        } catch {
          setSaveStatus("error");
        }
      }, 800);
    },
    [doc.id, isOwner]
  );

  async function saveTitle(newTitle) {
    const trimmed = newTitle.trim() || "Untitled Document";
    setTitle(trimmed);
    setEditingTitle(false);
    if (!isOwner || trimmed === doc.title) return;

    const res = await fetch(`/api/documents/${doc.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: trimmed }),
    });
    if (res.ok) setDoc((d) => ({ ...d, title: trimmed }));
  }

  function handleTitleKeyDown(e) {
    if (e.key === "Enter") e.target.blur();
    if (e.key === "Escape") {
      setTitle(doc.title);
      setEditingTitle(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {/* Top bar */}
      <header className="h-12 border-b border-surface-border bg-white flex items-center px-4 gap-3 flex-shrink-0 sticky top-0 z-10">
        <Link href="/" className="text-ink-muted hover:text-ink transition-colors flex-shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <div className="w-5 h-5 bg-brand-500 rounded flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <span className="text-sm font-bold text-ink">CollabDocs</span>
        </div>

        <span className="text-ink-faint">/</span>

        {/* Title */}
        {editingTitle && isOwner ? (
          <input
            ref={titleInputRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={(e) => saveTitle(e.target.value)}
            onKeyDown={handleTitleKeyDown}
            className="text-sm font-semibold text-ink bg-transparent border-b border-brand-400 outline-none min-w-0 w-48"
            autoFocus
          />
        ) : (
          <button
            onClick={() => isOwner && setEditingTitle(true)}
            className={`text-sm font-semibold text-ink truncate max-w-xs ${isOwner ? "hover:text-brand-600 cursor-text" : "cursor-default"}`}
            title={isOwner ? "Click to rename" : undefined}
          >
            {title}
          </button>
        )}

        {!isOwner && (
          <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-medium flex-shrink-0">
            View only
          </span>
        )}

        <div className="ml-auto flex items-center gap-2">
          {/* Save status */}
          <span className={`text-xs transition-opacity ${
            saveStatus === "saving" ? "text-ink-faint" :
            saveStatus === "saved"  ? "text-green-600" :
            saveStatus === "error"  ? "text-red-500"   : "opacity-0"
          }`}>
            {saveStatus === "saving" ? "Saving…" :
             saveStatus === "saved"  ? "Saved"   :
             saveStatus === "error"  ? "Save failed" : "·"}
          </span>

          {isOwner && (
            <button
              onClick={() => setShowShare(true)}
              className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              Share
            </button>
          )}

          <div className="w-7 h-7 rounded-full bg-ink flex items-center justify-center text-white text-xs font-bold cursor-default" title={user.email}>
            {user.name?.[0]?.toUpperCase() || "?"}
          </div>
        </div>
      </header>

      {/* Editor area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-8 py-12">
          <TiptapEditor
            content={doc.content}
            editable={isOwner}
            onUpdate={saveContent}
          />
        </div>
      </div>

      {showShare && (
        <ShareModal
          doc={doc}
          onClose={() => setShowShare(false)}
          onUpdate={(updatedDoc) => setDoc(updatedDoc)}
        />
      )}
    </div>
  );
}
