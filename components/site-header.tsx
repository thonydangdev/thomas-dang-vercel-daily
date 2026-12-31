import Link from "next/link";
import { Suspense } from "react";
import { LogoMark } from "./logo";
import { NavLinks, NavList } from "./nav-links";
import { SubscriptionIndicator } from "./subscription/subscription-indicator";
import { SITE_NAME } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="container-page flex h-16 items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-6">
          <Link
            href="/"
            className="flex min-h-10 items-center gap-2 font-semibold tracking-tight"
          >
            <LogoMark className="h-4 w-auto" />
            <span className="max-[440px]:sr-only">{SITE_NAME}</span>
          </Link>
          <nav aria-label="Main">
            <Suspense fallback={<NavList />}>
              <NavLinks />
            </Suspense>
          </nav>
        </div>
        <Suspense fallback={<div className="skeleton h-10 w-24" />}>
          <SubscriptionIndicator />
        </Suspense>
      </div>
    </header>
  );
}
