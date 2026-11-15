/**
 * Safely formats any image URL for <img> or <Image /> components.
 * - Leaves external URLs (http://, https://) untouched.
 * - Ensures local relative paths start with a single leading slash.
 * - Returns the fallback placeholder if the URL is missing or empty.
 */
export function formatImageUrl(url?: string | null): string {
  if (!url || typeof url !== "string" || url.trim() === "") {
    return "/placeholder.png";
  }

  const trimmed = url.trim();

  // If already an absolute web URL, return as-is
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  // If already starts with a slash, return as-is
  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  // Prepend single leading slash for local public assets
  return `/${trimmed}`;
}
