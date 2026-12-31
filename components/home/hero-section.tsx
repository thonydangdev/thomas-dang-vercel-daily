import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { SubscriptionForm } from "@/components/subscription/subscription-form";
import type { ArticleSummary } from "@/lib/api/types";
import { SITE_NAME } from "@/lib/site";
import { getSubscriptionStatus } from "@/lib/subscription";

export function HeroSection({
  headline,
  story,
}: {
  headline: string;
  story?: ArticleSummary;
}) {
  return (
    <section className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-12">
      <div>
        <p className="text-sm tracking-widest text-muted uppercase">
          The {SITE_NAME}
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tighter text-balance sm:text-5xl">
          {headline}.
        </h1>
        <p className="mt-4 max-w-lg text-lg text-pretty text-muted">
          Changelogs, engineering deep dives, customer stories, and community
          updates — all in one place.
        </p>
        <div className="mt-8 flex min-h-10 flex-wrap items-center gap-3">
          <Link href="/search" className="btn btn-primary">
            Browse articles <span aria-hidden="true">→</span>
          </Link>
          <Suspense fallback={null}>
            <HeroSubscribe />
          </Suspense>
        </div>
      </div>
      {story && <HeroStory article={story} />}
    </section>
  );
}

function HeroStory({ article }: { article: ArticleSummary }) {
  return (
    <Link href={`/articles/${article.slug}`} className="group block">
      <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-subtle">
        <Image
          src={article.image}
          alt=""
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1152px) 528px, (min-width: 1024px) 47vw, 100vw"
          className="object-cover"
        />
      </div>
      <p className="mt-3 text-sm text-muted">Latest story</p>
      <p className="font-semibold tracking-tight group-hover:underline">
        {article.title}
      </p>
    </Link>
  );
}

async function HeroSubscribe() {
  if ((await getSubscriptionStatus()) !== "inactive") return null;
  return <SubscriptionForm intent="subscribe" variant="secondary" />;
}
