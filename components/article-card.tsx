import Image from "next/image";
import Link from "next/link";
import type { ArticleSummary } from "@/lib/api/types";
import { formatCategory, formatDate } from "@/lib/format";

export function ArticleCard({
  article,
  headingLevel: Heading = "h3",
}: {
  article: ArticleSummary;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <article className="group relative flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-subtle">
        <Image
          src={article.image}
          alt=""
          fill
          sizes="(min-width: 1152px) 352px, (min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw"
          className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.02]"
        />
      </div>
      <ArticleMeta article={article} />
      <Heading className="text-lg leading-snug font-semibold tracking-tight text-pretty">
        {/* The ::after layer makes the whole card clickable. */}
        <Link
          href={`/articles/${article.slug}`}
          className="group-hover:underline after:absolute after:inset-0"
        >
          {article.title}
        </Link>
      </Heading>
      <p className="line-clamp-2 text-sm text-muted">{article.excerpt}</p>
    </article>
  );
}

export function ArticleMeta({ article }: { article: ArticleSummary }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
      <span className="font-medium text-foreground">
        {formatCategory(article.category)}
      </span>
      <span aria-hidden="true">·</span>
      <time dateTime={article.publishedAt}>
        {formatDate(article.publishedAt)}
      </time>
    </p>
  );
}

export function ArticleGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {children}
    </div>
  );
}

export function ArticleGridSkeleton({ count }: { count: number }) {
  return (
    <ArticleGrid>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="flex flex-col gap-3">
          <div className="skeleton aspect-video" />
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-6 w-full" />
          <div className="skeleton h-10 w-full" />
        </div>
      ))}
    </ArticleGrid>
  );
}
