import Link from "next/link";
import { connection } from "next/server";
import { getArticlePreview, getBreakingNews } from "@/lib/api/articles";

export async function BreakingNewsBanner() {
  // The item changes per request, so this subtree never prerenders.
  await connection();

  let headline: string;
  let href: string;
  try {
    const news = await getBreakingNews();
    // The API returns an article ID. Resolve it to the canonical slug.
    const article = await getArticlePreview(news.articleId);
    headline = news.headline;
    href = `/articles/${article?.slug ?? news.articleId}`;
  } catch (error) {
    // The banner is optional: the page still works without it.
    console.error("Breaking news failed:", error);
    return null;
  }

  return (
    <aside aria-label="Breaking news" className="bg-foreground text-background">
      <div className="container-page flex min-h-13 items-center gap-3 py-2 text-sm">
        <span className="rounded bg-background px-1.5 py-0.5 text-xs font-bold tracking-wide text-foreground uppercase">
          Breaking
        </span>
        <Link href={href} className="line-clamp-2 font-medium hover:underline">
          {headline}
        </Link>
      </div>
    </aside>
  );
}

export function BreakingNewsSkeleton() {
  return (
    <div aria-hidden="true" className="bg-foreground">
      <div className="container-page flex min-h-13 items-center gap-3 py-2">
        <div className="h-5 w-20 rounded bg-neutral-700" />
        <div className="h-4 w-2/3 max-w-sm rounded bg-neutral-700" />
      </div>
    </div>
  );
}
