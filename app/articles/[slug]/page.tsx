import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArticleBody,
  ArticleBodySkeleton,
} from "@/components/article/article-body";
import { ArticleHeader } from "@/components/article/article-header";
import { FeaturedImage } from "@/components/article/featured-image";
import {
  TrendingArticles,
  TrendingSkeleton,
} from "@/components/article/trending-articles";
import { getArticlePreview, getArticles } from "@/lib/api/articles";
import { formatCategory } from "@/lib/format";
import { openGraph } from "@/lib/site";

export async function generateStaticParams() {
  const { articles } = await getArticles({ limit: 100 });
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticlePreview(slug);
  if (!article) return { title: "Article not found" };

  const url = `/articles/${article.slug}`;
  return {
    title: article.title,
    description: article.excerpt,
    authors: [{ name: article.author.name }],
    keywords: article.tags,
    alternates: { canonical: url },
    openGraph: {
      ...openGraph({ title: article.title, description: article.excerpt, url }),
      type: "article",
      publishedTime: article.publishedAt,
      authors: [article.author.name],
      section: formatCategory(article.category),
      tags: article.tags,
      images: [{ url: article.image, alt: article.title }],
    },
  };
}

export default async function ArticlePage({
  params,
}: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  // Only the preview is loaded here. ArticleBody decides who gets the rest.
  const article = await getArticlePreview(slug);
  if (!article) notFound();

  return (
    <>
      <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <ArticleHeader article={article} />
        <FeaturedImage src={article.image} />
        <Suspense fallback={<ArticleBodySkeleton teaser={article.teaser} />}>
          <ArticleBody slug={slug} teaser={article.teaser} />
        </Suspense>
      </article>

      <section
        aria-labelledby="trending"
        className="container-page border-t border-border pt-10"
      >
        <h2 id="trending" className="mb-6 text-2xl font-bold tracking-tight">
          Trending
        </h2>
        <Suspense fallback={<TrendingSkeleton />}>
          <TrendingArticles excludeId={article.id} />
        </Suspense>
      </section>
    </>
  );
}
