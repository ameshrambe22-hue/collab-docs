import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import EditorPage from "@/components/EditorPage";

export const dynamic = "force-dynamic";

export default async function DocPage({ params }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userId = session.user.id;
  const docId = params.id;

  const doc = await prisma.document.findUnique({
    where: { id: docId },
    include: {
      owner: { select: { id: true, email: true, name: true } },
      shares: { include: { user: { select: { id: true, email: true, name: true } } } },
    },
  });

  if (!doc) notFound();

  const isOwner = doc.ownerId === userId;
  const isShared = doc.shares.some((s) => s.userId === userId);

  if (!isOwner && !isShared) notFound();

  const role = isOwner ? "owner" : "viewer";

  return (
    <EditorPage
      doc={JSON.parse(JSON.stringify(doc))}
      role={role}
      user={session.user}
    />
  );
}
