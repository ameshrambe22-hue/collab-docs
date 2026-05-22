/**
 * Unit tests for document and sharing business logic.
 * These test the validation and helper functions in isolation.
 */

// --- Document title validation ---
function validateTitle(title) {
  if (typeof title !== "string") return { valid: false, error: "Title must be a string" };
  const trimmed = title.trim();
  if (!trimmed) return { valid: false, error: "Title cannot be empty" };
  if (trimmed.length > 255) return { valid: false, error: "Title too long (max 255 chars)" };
  return { valid: true, title: trimmed };
}

describe("validateTitle", () => {
  test("accepts a normal title", () => {
    expect(validateTitle("My Document")).toEqual({ valid: true, title: "My Document" });
  });

  test("trims whitespace", () => {
    expect(validateTitle("  Hello  ")).toEqual({ valid: true, title: "Hello" });
  });

  test("rejects empty string", () => {
    expect(validateTitle("")).toMatchObject({ valid: false });
  });

  test("rejects whitespace-only string", () => {
    expect(validateTitle("   ")).toMatchObject({ valid: false });
  });

  test("rejects title longer than 255 chars", () => {
    expect(validateTitle("a".repeat(256))).toMatchObject({ valid: false });
  });

  test("accepts exactly 255 chars", () => {
    const title = "a".repeat(255);
    expect(validateTitle(title)).toEqual({ valid: true, title });
  });

  test("rejects non-string", () => {
    expect(validateTitle(null)).toMatchObject({ valid: false });
    expect(validateTitle(undefined)).toMatchObject({ valid: false });
    expect(validateTitle(42)).toMatchObject({ valid: false });
  });
});

// --- Share validation ---
function validateShareRequest({ ownerId, targetUserId, existingShares = [] }) {
  if (!targetUserId) return { valid: false, error: "User ID is required" };
  if (ownerId === targetUserId) return { valid: false, error: "Cannot share with yourself" };
  if (existingShares.includes(targetUserId)) {
    return { valid: false, error: "User already has access" };
  }
  return { valid: true };
}

describe("validateShareRequest", () => {
  test("allows sharing with a different user", () => {
    expect(validateShareRequest({ ownerId: "u1", targetUserId: "u2" })).toEqual({ valid: true });
  });

  test("prevents self-sharing", () => {
    expect(validateShareRequest({ ownerId: "u1", targetUserId: "u1" })).toMatchObject({
      valid: false,
      error: expect.stringContaining("yourself"),
    });
  });

  test("prevents duplicate shares", () => {
    expect(
      validateShareRequest({ ownerId: "u1", targetUserId: "u2", existingShares: ["u2"] })
    ).toMatchObject({ valid: false, error: expect.stringContaining("already") });
  });

  test("rejects missing target user", () => {
    expect(validateShareRequest({ ownerId: "u1", targetUserId: null })).toMatchObject({
      valid: false,
    });
  });
});

// --- Tiptap content validation ---
function isValidTiptapContent(content) {
  if (content === null || content === undefined) return false;
  try {
    const parsed = typeof content === "string" ? JSON.parse(content) : content;
    return !!(parsed && parsed.type === "doc");
  } catch {
    return false;
  }
}

describe("isValidTiptapContent", () => {
  test("accepts valid Tiptap JSON string", () => {
    const content = JSON.stringify({ type: "doc", content: [] });
    expect(isValidTiptapContent(content)).toBe(true);
  });

  test("accepts valid Tiptap JSON object", () => {
    expect(isValidTiptapContent({ type: "doc", content: [] })).toBe(true);
  });

  test("rejects invalid JSON", () => {
    expect(isValidTiptapContent("not json at all")).toBe(false);
  });

  test("rejects JSON without doc type", () => {
    expect(isValidTiptapContent(JSON.stringify({ type: "paragraph" }))).toBe(false);
  });

  test("rejects null/undefined", () => {
    expect(isValidTiptapContent(null)).toBe(false);
    expect(isValidTiptapContent(undefined)).toBe(false);
  });
});

// --- File type validation ---
const ALLOWED_EXTENSIONS = [".txt", ".md", ".docx"];

function validateFileUpload(filename, sizeBytes) {
  if (!filename) return { valid: false, error: "No filename provided" };
  const ext = ALLOWED_EXTENSIONS.find((e) => filename.toLowerCase().endsWith(e));
  if (!ext) {
    return {
      valid: false,
      error: `Unsupported type. Allowed: ${ALLOWED_EXTENSIONS.join(", ")}`,
    };
  }
  const MAX = 5 * 1024 * 1024;
  if (sizeBytes > MAX) return { valid: false, error: "File exceeds 5MB limit" };
  return { valid: true, ext };
}

describe("validateFileUpload", () => {
  test("accepts .txt file", () => {
    expect(validateFileUpload("notes.txt", 1000)).toMatchObject({ valid: true, ext: ".txt" });
  });

  test("accepts .md file", () => {
    expect(validateFileUpload("README.md", 500)).toMatchObject({ valid: true, ext: ".md" });
  });

  test("accepts .docx file", () => {
    expect(validateFileUpload("report.docx", 200000)).toMatchObject({ valid: true, ext: ".docx" });
  });

  test("rejects .pdf file", () => {
    expect(validateFileUpload("doc.pdf", 1000)).toMatchObject({ valid: false });
  });

  test("rejects file over 5MB", () => {
    expect(validateFileUpload("big.txt", 6 * 1024 * 1024)).toMatchObject({
      valid: false,
      error: expect.stringContaining("5MB"),
    });
  });

  test("handles uppercase extensions", () => {
    expect(validateFileUpload("NOTES.TXT", 100)).toMatchObject({ valid: true });
  });
});
