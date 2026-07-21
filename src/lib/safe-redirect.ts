// path: src/lib/safe-redirect.ts
/**
 * Only allow same-origin relative paths (open-redirect safe).
 */
export function safeInternalPath(
  value: FormDataEntryValue | string | null | undefined,
  fallback = "/explore",
): string {
  if (typeof value !== "string") return fallback;
  const path = value.trim();
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("://")) {
    return fallback;
  }
  return path;
}
