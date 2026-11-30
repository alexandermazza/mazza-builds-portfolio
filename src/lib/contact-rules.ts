// The contact note's rules, shared by the page (inline hints) and /api/contact (the real check).
export type ContactField = "name" | "email" | "message";

// in the order they are checked and reported
export const RULES: Record<ContactField, [test: (value: string) => boolean, message: string]> = {
  name: [(v) => v.trim().length > 0, "Add your name so I know who's writing."],
  email: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "That email doesn't look right. Check it so I can write back."],
  message: [(v) => v.trim().length > 0, "Write a line or two about what's on your mind."],
};

export function validateContact(
  input: Record<ContactField, unknown>,
): { ok: true; value: Record<ContactField, string> } | { ok: false; field: ContactField; message: string } {
  const value = {} as Record<ContactField, string>;
  for (const field of Object.keys(RULES) as ContactField[]) {
    const v = input[field];
    const [test, message] = RULES[field];
    if (typeof v !== "string" || !test(v)) return { ok: false, field, message };
    value[field] = field === "email" ? v : v.trim();
  }
  return { ok: true, value };
}

// Bots fill every field they find and post within a second or two; people do neither. The note carries a
// trap field ("subject") nobody can see, and the time the page was served ("t").
export const MIN_FILL_MS = 3000;

export function looksAutomated(input: { subject?: unknown; t?: unknown }, now: number): boolean {
  // a missing or junk t gives NaN, which fails the comparison, so a bare POST counts as a bot
  return Boolean(input.subject) || !(now - Number(input.t) >= MIN_FILL_MS);
}
