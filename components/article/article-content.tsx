import Image from "next/image";
import { InlineText } from "./inline-text";
import type { ContentBlock } from "@/lib/api/types";

export function ArticleContent({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="space-y-6 text-lg leading-relaxed wrap-break-word">
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p className="whitespace-pre-line">
          <InlineText text={block.text} />
        </p>
      );
    case "heading": {
      const isTopLevel = block.level === 2;
      const Heading = isTopLevel ? "h2" : "h3";
      return (
        <Heading
          className={`pt-4 font-bold tracking-tight ${isTopLevel ? "text-2xl" : "text-xl"}`}
        >
          <InlineText text={block.text} />
        </Heading>
      );
    }
    case "blockquote":
      return (
        <blockquote className="border-l-2 border-foreground pl-6 text-xl">
          <InlineText text={block.text} />
        </blockquote>
      );
    case "unordered-list":
    case "ordered-list": {
      const List = block.type === "ordered-list" ? "ol" : "ul";
      return (
        <List
          className={`space-y-2 pl-6 ${block.type === "ordered-list" ? "list-decimal" : "list-disc"}`}
        >
          {block.items.map((item, index) => (
            <li key={index}>
              <InlineText text={item} />
            </li>
          ))}
        </List>
      );
    }
    case "image":
      // Some API image blocks have an empty src. There is nothing to show.
      if (!block.src) return null;
      return (
        <figure>
          <div className="relative aspect-video overflow-hidden rounded-lg bg-subtle">
            <Image
              src={block.src}
              alt={block.alt}
              fill
              sizes="(min-width: 768px) 720px, 100vw"
              className="object-contain"
            />
          </div>
          {block.caption && (
            <figcaption className="mt-2 text-sm text-muted">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
  }
}
