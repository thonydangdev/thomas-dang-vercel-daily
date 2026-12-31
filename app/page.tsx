import type { Metadata } from "next";
import { Suspense } from "react";
import {
  BreakingNewsBanner,
  BreakingNewsSkeleton,
} from "@/components/breaking-news";
import { FeaturedArticles } from "@/components/home/featured-articles";
import { HeroSection } from "@/components/home/hero-section";
import { getArticles } from "@/lib/api/articles";
import { SITE_DESCRIPTION, SITE_NAME, openGraph } from "@/lib/site";

const HEADLINE = "News and insights for modern web developers";
const FEATURED_COUNT = 6;

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME}: ${HEADLINE}` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: openGraph({
    title: `${SITE_NAME}: ${HEADLINE}`,
    description: SITE_DESCRIPTION,
    url: "/",
  }),
};

export default async function HomePage() {
  const [featured, recent] = await Promise.all([
    getArticles({ featured: true }),
    getArticles(),
  ]);

  // Lead with the newest story that isn't already in the featured grid, and
  // top the grid up with recent stories if fewer than six are featured.
  const others = recent.articles.filter((article) => !article.featured);
  const heroStory = others[0] ?? featured.articles[0];
  const featuredArticles = [...featured.articles, ...others.slice(1)].slice(
    0,
    FEATURED_COUNT,
  );

  return (
    <>
      <Suspense fallback={<BreakingNewsSkeleton />}>
        <BreakingNewsBanner />
      </Suspense>

      <HeroSection headline={HEADLINE} story={heroStory} />
      <FeaturedArticles articles={featuredArticles} />
    </>
  );
}
