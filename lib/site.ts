import type { Metadata } from "next";

export const SITE_NAME = "Vercel Daily";
export const SITE_DESCRIPTION =
  "Changelogs, engineering deep dives, customer stories, and community updates for modern web developers.";

// Vercel sets VERCEL_PROJECT_PRODUCTION_URL automatically on deployments.
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

/**
 * Next.js replaces nested metadata objects instead of merging them, so each
 * page builds its Open Graph data from these shared defaults.
 */
export function openGraph(
  overrides: { title: string; description: string; url: string },
): NonNullable<Metadata["openGraph"]> {
  return {
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    ...overrides,
  };
}
