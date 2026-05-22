const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const SAMPLE_CONTENT = JSON.stringify({
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 1 },
      content: [{ type: "text", text: "Welcome to CollabDocs" }],
    },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "This is a sample document. You can " },
        { type: "text", marks: [{ type: "bold" }], text: "bold" },
        { type: "text", text: ", " },
        { type: "text", marks: [{ type: "italic" }], text: "italicize" },
        { type: "text", text: ", or " },
        { type: "text", marks: [{ type: "underline" }], text: "underline" },
        { type: "text", text: " any text." },
      ],
    },
    {
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: "Getting Started" }],
    },
    {
      type: "bulletList",
      content: [
        {
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "Create a new document from the dashboard" }],
            },
          ],
        },
        {
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "Share documents with other users" }],
            },
          ],
        },
        {
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "Upload .txt or .md files to import content" }],
            },
          ],
        },
      ],
    },
  ],
});

async function main() {
  console.log("🌱 Seeding database...");

  const hash = (pw) => bcrypt.hash(pw, 10);

  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      email: "alice@example.com",
      name: "Alice Chen",
      passwordHash: await hash("password123"),
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@example.com" },
    update: {},
    create: {
      email: "bob@example.com",
      name: "Bob Patel",
      passwordHash: await hash("password123"),
    },
  });

  const charlie = await prisma.user.upsert({
    where: { email: "charlie@example.com" },
    update: {},
    create: {
      email: "charlie@example.com",
      name: "Charlie Kim",
      passwordHash: await hash("password123"),
    },
  });

  // Alice's documents
  const doc1 = await prisma.document.upsert({
    where: { id: "sample-doc-1" },
    update: {},
    create: {
      id: "sample-doc-1",
      title: "Welcome to CollabDocs",
      content: SAMPLE_CONTENT,
      ownerId: alice.id,
    },
  });

  const doc2 = await prisma.document.upsert({
    where: { id: "sample-doc-2" },
    update: {},
    create: {
      id: "sample-doc-2",
      title: "Q3 Planning Notes",
      content: JSON.stringify({
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 1 },
            content: [{ type: "text", text: "Q3 Planning Notes" }],
          },
          {
            type: "paragraph",
            content: [{ type: "text", text: "Key initiatives for Q3..." }],
          },
        ],
      }),
      ownerId: alice.id,
    },
  });

  // Share doc1 with Bob
  await prisma.documentShare.upsert({
    where: { documentId_userId: { documentId: doc1.id, userId: bob.id } },
    update: {},
    create: { documentId: doc1.id, userId: bob.id },
  });

  // Bob's document
  await prisma.document.upsert({
    where: { id: "sample-doc-3" },
    update: {},
    create: {
      id: "sample-doc-3",
      title: "Bob's Design Spec",
      content: JSON.stringify({
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 1 },
            content: [{ type: "text", text: "Design Specification" }],
          },
          {
            type: "orderedList",
            content: [
              {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "Define user requirements" }],
                  },
                ],
              },
              {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "Create wireframes" }],
                  },
                ],
              },
            ],
          },
        ],
      }),
      ownerId: bob.id,
    },
  });

  console.log(`✅ Created users: alice@example.com, bob@example.com, charlie@example.com`);
  console.log(`✅ Password for all users: password123`);
  console.log(`✅ Created 3 sample documents`);
  console.log(`✅ Shared "Welcome to CollabDocs" with Bob`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
