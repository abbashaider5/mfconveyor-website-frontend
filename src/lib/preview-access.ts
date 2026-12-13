export const PREVIEW_COOKIE = "mf_preview";

export function previewCode() {
  return process.env.SITE_ACCESS_CODE || "006612";
}

export function normalizeCode(value: string) {
  return value.trim().replace(/\s+/g, "");
}

export function codesMatch(input: string, expected: string) {
  const given = normalizeCode(input);
  if (given.length !== expected.length) return false;
  let mismatch = 0;
  for (let i = 0; i < given.length; i++) {
    mismatch |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return mismatch === 0;
}

export async function previewToken(code = previewCode()) {
  const data = new TextEncoder().encode(`mfconveyor-preview:${code}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
