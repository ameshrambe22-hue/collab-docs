import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const SUPPORTED_TYPES = [".txt", ".md", ".docx"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function textToTiptap(text) {
  const paragraphs = text.split(/\n+/).filter((l) => l.trim());
  return JSON.stringify({
    type: "doc",
    content: paragraphs.map((p) => ({
      type: "paragraph",
      content: p.trim() ? [{ type: "text", text: p.trim() }] : [],
    })),
  });
}

function mdToTiptap(text) {
  const lines = text.split("\n");
  const content = [];

  for (const line of lines) {
    if (line.startsWith("# ")) {
      content.push({ type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: line.slice(2) }] });
    } else if (line.startsWith("## ")) {
      content.push({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: line.slice(3) }] });
    } else if (line.startsWith("### ")) {
      content.push({ type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: line.slice(4) }] });
    } else if (line.trim()) {
      content.push({ type: "paragraph", content: [{ type: "text", text: line.trim() }] });
    }
  }

  return JSON.stringify({ type: "doc", content: content.length ? content : [] });
}

// POST /api/documents/[id]/upload — upload a file and replace/import content
// Also supports id="new" to create a new document from the upload
export async function POST(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Invalid form data" }, { status: 400 });

  const file = formData.get("file");
  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "File exceeds 5MB limit" }, { status: 400 });
  }

  const name = file.name.toLowerCase();
  const ext = SUPPORTED_TYPES.find((e) => name.endsWith(e));
  if (!ext) {
    return NextResponse.json(
      { error: `Unsupported file type. Supported: ${SUPPORTED_TYPES.join(", ")}` },
      { status: 400 }
    );
  }

  let tiptapContent;
  const title = file.name.replace(/\.[^/.]+$/, "") || "Imported Document";

  if (ext === ".docx") {
    const mammoth = (await import("mammoth")).default;
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await mammoth.extractRawText({ buffer });
    tiptapContent = textToTiptap(result.value);
  } else {
    const text = await file.text();
    tiptapContent = ext === ".md" ? mdToTiptap(text) : textToTiptap(text);
  }

  // Create a new document from the upload
  const doc = await prisma.document.create({
    data: {
      title,
      content: tiptapContent,
      ownerId: session.user.id,
    },
  });

  return NextResponse.json({ success: true, document: doc }, { status: 201 });
}
