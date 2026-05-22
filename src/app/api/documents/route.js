import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/documents — list owned + shared docs for current user
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;

  const [owned, shared] = await Promise.all([
    prisma.document.findMany({
      where: { ownerId: userId },
      include: { shares: { include: { user: { select: { id: true, email: true, name: true } } } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.documentShare.findMany({
      where: { userId },
      include: {
        document: {
          include: {
            owner: { select: { id: true, email: true, name: true } },
            shares: { include: { user: { select: { id: true, email: true, name: true } } } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    owned: owned.map((d) => ({ ...d, role: "owner" })),
    shared: shared.map((s) => ({ ...s.document, role: "viewer" })),
  });
}

// POST /api/documents — create new document
export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const title = (body.title || "Untitled Document").trim().slice(0, 255);
  const content = body.content || '{"type":"doc","content":[]}';

  if (!title) {
    return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 });
  }

  const doc = await prisma.document.create({
    data: { title, content, ownerId: session.user.id },
  });

  return NextResponse.json(doc, { status: 201 });
}
