import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/documents/[id]/share — share with a user by email
export async function POST(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const doc = await prisma.document.findUnique({ where: { id: params.id } });
  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  if (doc.ownerId !== session.user.id) {
    return NextResponse.json({ error: "Only the owner can share this document" }, { status: 403 });
  }

  const { email } = await req.json().catch(() => ({}));
  if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });

  const targetUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    select: { id: true, email: true, name: true },
  });
  if (!targetUser) {
    return NextResponse.json({ error: "No user found with that email" }, { status: 404 });
  }
  if (targetUser.id === session.user.id) {
    return NextResponse.json({ error: "You cannot share a document with yourself" }, { status: 400 });
  }

  const share = await prisma.documentShare.upsert({
    where: { documentId_userId: { documentId: params.id, userId: targetUser.id } },
    update: {},
    create: { documentId: params.id, userId: targetUser.id },
    include: { user: { select: { id: true, email: true, name: true } } },
  });

  return NextResponse.json({ success: true, share });
}

// DELETE /api/documents/[id]/share — revoke access by email
export async function DELETE(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const doc = await prisma.document.findUnique({ where: { id: params.id } });
  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  if (doc.ownerId !== session.user.id) {
    return NextResponse.json({ error: "Only the owner can manage sharing" }, { status: 403 });
  }

  const { email } = await req.json().catch(() => ({}));
  if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });

  const targetUser = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!targetUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

  await prisma.documentShare.deleteMany({
    where: { documentId: params.id, userId: targetUser.id },
  });

  return NextResponse.json({ success: true });
}
