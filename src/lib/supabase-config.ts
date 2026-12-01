const PLACEHOLDER_MARKERS = [
  "placeholder",
  "your-project-ref",
  "your-anon-key",
  "your-publishable-key",
  "change-me",
  "changeme",
  "example.invalid",
];

/** Reject placeholder build values so CI/local builds stay in local-only mode. */
export function isSupabaseConfigUsable(
  url: string | undefined,
  key: string | undefined,
): boolean {
  if (!url?.trim() || !key?.trim()) return false;

  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return false;
  }

  const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
  if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && isLoopback)) {
    return false;
  }
  if (parsed.username || parsed.password) return false;

  const values = `${url} ${key}`.toLowerCase();
  return !PLACEHOLDER_MARKERS.some((marker) => values.includes(marker));
}
