import { ArticleContent } from "./article-content";
import { Paywall, Teaser } from "./paywall";
import { getArticleBody } from "@/lib/api/articles";

/** Renders the full story for subscribers, or the teaser and paywall. */
export async function ArticleBody({
  slug,
  teaser,
}: {
  slug: string;
  teaser: string;
}) {
  const access = await getArticleBody(slug);
  if (access.status === "active") {
    return <ArticleContent blocks={access.blocks} />;
  }
  return <Paywall slug={slug} teaser={teaser} status={access.status} />;
}

export function ArticleBodySkeleton({ teaser }: { teaser: string }) {
  return (
    <div className="space-y-6">
      <Teaser text={teaser} />
      <div aria-hidden="true" className="space-y-3">
        <div className="skeleton h-5" />
        <div className="skeleton h-5" />
        <div className="skeleton h-5 w-2/3" />
      </div>
    </div>
  );
}
