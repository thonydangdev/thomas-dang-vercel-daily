import { ArticleCard, ArticleGrid } from "@/components/article-card";
import type { ArticleSummary } from "@/lib/api/types";

export function FeaturedArticles({ articles }: { articles: ArticleSummary[] }) {
  return (
    <section aria-labelledby="featured" className="container-page py-8">
      <h2 id="featured" className="text-2xl font-bold tracking-tight">
        Featured
      </h2>
      <p className="mt-1 mb-8 text-muted">
        Handpicked stories from the team.
      </p>
      <ArticleGrid>
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </ArticleGrid>
    </section>
  );
}
