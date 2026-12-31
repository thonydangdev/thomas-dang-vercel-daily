import type { ReactNode } from "react";

// Order matters: code first, so Markdown inside backticks stays literal.
const INLINE_MARKDOWN =
  /`([^`]+)`|\*\*(.+?)\*\*|\[((?:`[^`]*`|[^\]])+)\]\((https?:\/\/[^\s)]+)\)|\*([^*\s][^*]*)\*/g;

/**
 * The API's text fields contain inline Markdown: code, bold, links, italics.
 * This renders them as React elements, so no raw HTML is ever injected.
 */
export function InlineText({ text }: { text: string }) {
  return <>{parse(text)}</>;
}

function parse(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_MARKDOWN)) {
    const [raw, code, bold, linkText, href, italic] = match;
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const key = match.index;

    if (code !== undefined) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[0.875em] wrap-anywhere"
        >
          {code}
        </code>,
      );
    } else if (bold !== undefined) {
      nodes.push(<strong key={key}>{parse(bold)}</strong>);
    } else if (linkText !== undefined) {
      nodes.push(
        <a
          key={key}
          href={href}
          className="underline decoration-neutral-400 underline-offset-4 hover:decoration-foreground"
        >
          {parse(linkText)}
        </a>,
      );
    } else if (italic !== undefined) {
      nodes.push(<em key={key}>{parse(italic)}</em>);
    }
    lastIndex = match.index + raw.length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}
