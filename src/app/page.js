import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DashboardClient from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userId = session.user.id;

  const [owned, sharedWith] = await Promise.all([
    prisma.document.findMany({
      where: { ownerId: userId },
      include: {
        shares: { include: { user: { select: { id: true, email: true, name: true } } } },
      },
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

  const sharedDocs = sharedWith.map((s) => s.document);

  return (
    <DashboardClient
      user={session.user}
      ownedDocs={JSON.parse(JSON.stringify(owned))}
      sharedDocs={JSON.parse(JSON.stringify(sharedDocs))}
    />
  );
}
