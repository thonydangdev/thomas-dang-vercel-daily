import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ArticleCard,
  ArticleGrid,
  ArticleGridSkeleton,
} from "@/components/article-card";
import { SearchPanel } from "@/components/search/search-panel";
import { getArticles, getCategories } from "@/lib/api/articles";
import { openGraph } from "@/lib/site";

const RESULT_LIMIT = 5;
const RECENT_LIMIT = 9;
const MAX_QUERY_LENGTH = 100;

const TITLE = "Search articles";
const DESCRIPTION =
  "Search Vercel Daily by keyword, or browse changelogs, engineering, customer, company and community stories.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/search" },
  openGraph: openGraph({
    title: TITLE,
    description: DESCRIPTION,
    url: "/search",
  }),
};

export default async function SearchPage({
  searchParams,
}: PageProps<"/search">) {
  const categories = await getCategories();

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="mb-6 text-3xl font-bold tracking-tighter sm:text-4xl">
        Search
      </h1>
      <Suspense fallback={<SearchSkeleton />}>
        <SearchPanel categories={categories}>
          <Suspense fallback={<LoadingState />}>
            <SearchResults searchParams={searchParams} />
          </Suspense>
        </SearchPanel>
      </Suspense>
    </div>
  );
}

async function SearchResults({
  searchParams,
}: Pick<PageProps<"/search">, "searchParams">) {
  const [params, categories] = await Promise.all([
    searchParams,
    getCategories(),
  ]);

  // The URL is user input: ignore repeated params and unknown categories.
  const search =
    typeof params.q === "string"
      ? params.q.trim().slice(0, MAX_QUERY_LENGTH)
      : "";
  const category = categories.find(({ slug }) => slug === params.category);
  const isSearch = search !== "" || category !== undefined;

  const { articles, total } = await getArticles({
    search: search || undefined,
    category: category?.slug,
    limit: isSearch ? RESULT_LIMIT : RECENT_LIMIT,
  });

  const scope = [
    search && `for “${search}”`,
    category && `in ${category.name}`,
  ]
    .filter(Boolean)
    .join(" ");

  const isEmpty = articles.length === 0;
  const heading = isEmpty
    ? `No articles found ${scope}`
    : isSearch
      ? `Showing ${articles.length} of ${total} ${total === 1 ? "article" : "articles"} ${scope}`
      : "Recent articles";

  return (
    <section aria-labelledby="results">
      {/* Announces new results. On the <h2>, role="status" would replace its heading role. */}
      <p role="status" className="sr-only">
        {heading}
      </p>
      {isEmpty ? (
        <EmptyState heading={heading} />
      ) : (
        <>
          <h2 id="results" className="mb-6 text-lg font-semibold wrap-anywhere">
            {heading}
          </h2>
          <ArticleGrid>
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </ArticleGrid>
        </>
      )}
    </section>
  );
}

function EmptyState({ heading }: { heading: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border px-6 py-16 text-center">
      <h2 id="results" className="text-xl font-semibold wrap-anywhere">
        {heading}
      </h2>
      <p className="mt-2 text-muted">
        Check the spelling, try a broader term, or choose another category.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div role="status" aria-label="Loading articles">
      <div className="skeleton mb-6 h-7 w-48" />
      <ArticleGridSkeleton count={6} />
    </div>
  );
}

function SearchSkeleton() {
  return (
    <>
      <div aria-hidden="true" className="skeleton mb-10 h-44 sm:h-24" />
      <LoadingState />
    </>
  );
}
