import type { ArticleSummary } from "@/lib/api/types";
import { formatCategory, formatDate } from "@/lib/format";

export function ArticleHeader({ article }: { article: ArticleSummary }) {
  return (
    <header>
      <p className="text-sm font-medium">
        {formatCategory(article.category)}
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tighter text-balance sm:text-5xl">
        {article.title}
      </h1>
      <p className="mt-5 text-muted">
        By{" "}
        <span className="font-medium text-foreground">
          {article.author.name}
        </span>{" "}
        <span aria-hidden="true">·</span>{" "}
        <time dateTime={article.publishedAt}>
          {formatDate(article.publishedAt)}
        </time>
      </p>
    </header>
  );
}
