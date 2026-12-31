const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  // The API publishes in US time. A fixed zone keeps dates stable everywhere.
  timeZone: "America/Chicago",
});

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

/** "company-news" -> "Company News" */
export function formatCategory(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
