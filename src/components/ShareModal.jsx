"use client";
import { useState, useEffect, useRef } from "react";

export default function ShareModal({ doc, onClose, onUpdate }) {
  const [email, setEmail] = useState("");
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [shares, setShares] = useState(doc.shares || []);
  const [revoking, setRevoking] = useState(null);
  const inputRef = useRef();

  useEffect(() => {
    inputRef.current?.focus();
    // Close on Escape
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  async function handleShare(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const emailTrimmed = email.trim().toLowerCase();
    if (!emailTrimmed) return;

    // Quick validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setError("Please enter a valid email address");
      return;
    }

    if (shares.some((s) => s.user.email === emailTrimmed)) {
      setError("This user already has access");
      return;
    }

    setSharing(true);
    const res = await fetch(`/api/documents/${doc.id}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailTrimmed }),
    });
    const data = await res.json();
    setSharing(false);

    if (!res.ok) {
      setError(data.error || "Failed to share");
      return;
    }

    const newShares = [...shares, data.share];
    setShares(newShares);
    setEmail("");
    setSuccess(`Shared with ${data.share.user.name || emailTrimmed}`);
    onUpdate({ ...doc, shares: newShares });
    setTimeout(() => setSuccess(""), 3000);
  }

  async function handleRevoke(shareEmail) {
    setRevoking(shareEmail);
    const res = await fetch(`/api/documents/${doc.id}/share`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: shareEmail }),
    });
    setRevoking(null);
    if (res.ok) {
      const newShares = shares.filter((s) => s.user.email !== shareEmail);
      setShares(newShares);
      onUpdate({ ...doc, shares: newShares });
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold text-ink">Share document</h2>
            <p className="text-xs text-ink-muted mt-0.5 truncate max-w-xs">{doc.title}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-ink-muted hover:bg-surface-raised transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Add collaborator */}
        <form onSubmit={handleShare} className="flex gap-2 mb-4">
          <input
            ref={inputRef}
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }}
            placeholder="Enter email address"
            className="flex-1 border border-surface-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
          />
          <button
            type="submit"
            disabled={sharing || !email.trim()}
            className="bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white text-sm font-semibold px-3 py-2 rounded-lg transition-colors"
          >
            {sharing ? "…" : "Share"}
          </button>
        </form>

        {error && (
          <p className="text-red-600 text-xs mb-3 -mt-1">{error}</p>
        )}
        {success && (
          <p className="text-green-600 text-xs mb-3 -mt-1 flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
            {success}
          </p>
        )}

        {/* Hint */}
        <p className="text-xs text-ink-faint mb-4">
          Only registered users can be added. Demo: alice@example.com, bob@example.com, charlie@example.com
        </p>

        {/* Current shares */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-2">
            People with access
          </p>
          <div className="space-y-2">
            {/* Owner (always shown) */}
            <div className="flex items-center gap-2 py-1">
              <div className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {doc.owner?.name?.[0]?.toUpperCase() || "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink truncate">{doc.owner?.name}</p>
                <p className="text-xs text-ink-muted truncate">{doc.owner?.email}</p>
              </div>
              <span className="text-xs text-ink-faint font-medium">Owner</span>
            </div>

            {shares.map((share) => (
              <div key={share.id} className="flex items-center gap-2 py-1">
                <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {share.user.name?.[0]?.toUpperCase() || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{share.user.name}</p>
                  <p className="text-xs text-ink-muted truncate">{share.user.email}</p>
                </div>
                <button
                  onClick={() => handleRevoke(share.user.email)}
                  disabled={revoking === share.user.email}
                  className="text-xs text-ink-faint hover:text-red-500 font-medium transition-colors disabled:opacity-50"
                >
                  {revoking === share.user.email ? "…" : "Remove"}
                </button>
              </div>
            ))}

            {shares.length === 0 && (
              <p className="text-xs text-ink-faint italic">No collaborators yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
