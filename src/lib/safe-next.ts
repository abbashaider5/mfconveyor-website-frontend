export function safeNext(value: string | string[] | null | undefined) {
  const raw = (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  if (
    !raw.startsWith("/") ||
    raw.startsWith("//") ||
    raw.includes("\\") ||
    raw.includes("%") ||
    raw.includes("://")
  ) {
    return "/";
  }
  const path = raw.split("?")[0]?.split("#")[0] ?? "/";
  if (path === "/coming-soon" || path.startsWith("/api/")) return "/";
  return raw;
}
