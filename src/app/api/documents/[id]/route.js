import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getAccessibleDoc(docId, userId) {
  const doc = await prisma.document.findUnique({
    where: { id: docId },
    include: {
      owner: { select: { id: true, email: true, name: true } },
      shares: { include: { user: { select: { id: true, email: true, name: true } } } },
    },
  });
  if (!doc) return { doc: null, role: null };

  if (doc.ownerId === userId) return { doc, role: "owner" };

  const share = doc.shares.find((s) => s.userId === userId);
  if (share) return { doc, role: "viewer" };

  return { doc: null, role: null };
}

// GET /api/documents/[id]
export async function GET(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { doc, role } = await getAccessibleDoc(params.id, session.user.id);
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ ...doc, role });
}

// PUT /api/documents/[id] — update title or content
export async function PUT(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { doc, role } = await getAccessibleDoc(params.id, session.user.id);
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (role !== "owner") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const data = {};

  if (body.title !== undefined) {
    const title = body.title.trim().slice(0, 255);
    if (!title) return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 });
    data.title = title;
  }
  if (body.content !== undefined) {
    data.content = body.content;
  }

  const updated = await prisma.document.update({
    where: { id: params.id },
    data,
  });

  return NextResponse.json(updated);
}

// DELETE /api/documents/[id]
export async function DELETE(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { doc, role } = await getAccessibleDoc(params.id, session.user.id);
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (role !== "owner") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.document.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
