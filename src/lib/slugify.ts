/**
 * Slugify a free-form string into a URL-safe segment.
 *
 * - Lower-cases
 * - Replaces any run of non-[a-z0-9] with a single "-"
 * - Trims leading/trailing "-"
 * - Caps the length so it fits in a URL and a Postgres VARCHAR without drama
 *
 * Exposed as a single source of truth so the admin form, the API route, the
 * detail page lookup, and any future seed scripts all agree on what a valid
 * slug looks like.
 */
export function slugify(input: string, maxLength = 120): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}
