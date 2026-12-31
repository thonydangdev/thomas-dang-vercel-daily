import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getSubscriptionStatus } from "@/lib/subscription";
import { ApiError } from "./client";
import { newsApiRequest } from "./news";
import type {
  Article,
  ArticlePreview,
  ArticleSummary,
  BreakingNews,
  Category,
  ContentBlock,
} from "./types";

type ArticleQuery = {
  featured?: boolean;
  category?: string;
  search?: string;
  limit?: number;
};

/** Lists the public fields one by one, so the body can't leak by accident. */
function toSummary(article: Article): ArticleSummary {
  return {
    id: article.id,
    title: article.title.trim(),
    slug: article.slug,
    excerpt: article.excerpt,
    category: article.category,
    author: article.author,
    image: article.image,
    publishedAt: article.publishedAt,
    featured: article.featured,
    tags: article.tags,
  };
}

export async function getArticles(
  query: ArticleQuery = {},
): Promise<{ articles: ArticleSummary[]; total: number }> {
  "use cache";
  cacheTag("articles");
  // Search terms are unbounded, so those entries are kept for less time.
  if (query.search) cacheLife("minutes");
  else cacheLife("hours");

  const params = new URLSearchParams();
  if (query.featured) params.set("featured", "true");
  if (query.category) params.set("category", query.category);
  if (query.search) params.set("search", query.search);
  params.set("limit", String(query.limit ?? 20));

  const { data, pagination } = await newsApiRequest<Article[]>(
    `/articles?${params}`,
  );
  return {
    articles: data.map(toSummary),
    total: pagination?.total ?? data.length,
  };
}

/** Returns null when the article does not exist. Accepts an ID or a slug. */
async function getArticle(idOrSlug: string): Promise<Article | null> {
  "use cache";
  cacheTag("articles");

  try {
    const { data } = await newsApiRequest<Article>(
      `/articles/${encodeURIComponent(idOrSlug)}`,
    );
    // Some paths, such as /articles/trending, are other API endpoints. They
    // succeed but don't return an article.
    if (!Array.isArray(data.content)) {
      cacheLife("minutes");
      return null;
    }
    cacheLife("hours");
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      // Re-check soon, in case the article is published later.
      cacheLife("minutes");
      return null;
    }
    throw error;
  }
}

export async function getArticlePreview(
  idOrSlug: string,
): Promise<ArticlePreview | null> {
  const article = await getArticle(idOrSlug);
  if (!article) return null;

  const firstParagraph = article.content.find(
    (block) => block.type === "paragraph",
  );
  return {
    ...toSummary(article),
    teaser: firstParagraph?.text ?? article.excerpt,
  };
}

export type ArticleAccess =
  | { status: "active"; blocks: ContentBlock[] }
  | { status: "inactive" | "unknown" };

/**
 * The paywall. The full body can only be read through this function, which
 * checks the subscription itself, so no caller can skip the check. When the
 * check fails ("unknown"), the body stays locked.
 */
export async function getArticleBody(
  idOrSlug: string,
): Promise<ArticleAccess> {
  const status = await getSubscriptionStatus();
  if (status !== "active") return { status };
  const article = await getArticle(idOrSlug);
  return { status, blocks: article?.content ?? [] };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("categories");
  cacheLife("days");

  const { data } = await newsApiRequest<Category[]>("/categories");
  return data;
}

/** Not cached: the API picks different articles on every request. */
export async function getTrendingArticles(
  excludeId: string,
): Promise<ArticleSummary[]> {
  const params = new URLSearchParams({ exclude: excludeId });
  const { data } = await newsApiRequest<Article[]>(`/articles/trending?${params}`);
  return data.slice(0, 4).map(toSummary);
}

/** Not cached: the API may return a different item on every request. */
export async function getBreakingNews(): Promise<BreakingNews> {
  const { data } = await newsApiRequest<BreakingNews>("/breaking-news");
  return data;
}
