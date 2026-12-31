import { connection } from "next/server";
import { ArticleMeta } from "@/components/article-card";
import { getTrendingArticles } from "@/lib/api/articles";
import type { ArticleSummary } from "@/lib/api/types";
import Image from "next/image";
import Link from "next/link";

export async function TrendingArticles({ excludeId }: { excludeId: string }) {
  // Trending is random per request, so this subtree never prerenders.
  await connection();

  let articles: ArticleSummary[];
  try {
    articles = await getTrendingArticles(excludeId);
  } catch (error) {
    // Trending is optional: the article is still readable without it.
    console.error("Trending articles failed:", error);
    return <p className="text-muted">Trending stories are unavailable.</p>;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {articles.map((article) => (
        <article key={article.id} className="group relative space-y-2">
          <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-subtle">
            <Image
              src={article.image}
              alt=""
              fill
              sizes="(min-width: 1152px) 258px, (min-width: 1024px) 23vw, (min-width: 640px) 47vw, 100vw"
              className="object-cover"
            />
          </div>
          <ArticleMeta article={article} />
          <h3 className="leading-snug font-semibold tracking-tight">
            <Link
              href={`/articles/${article.slug}`}
              className="group-hover:underline after:absolute after:inset-0"
            >
              {article.title}
            </Link>
          </h3>
        </article>
      ))}
    </div>
  );
}

export function TrendingSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="space-y-2">
          <div className="skeleton aspect-video" />
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-11" />
        </div>
      ))}
    </div>
  );
}
