# Vercel Daily

A news publication built with Next.js 16 for the Vercel Next.js Foundations certification. It uses Cache Components, Partial Prefetching, Suspense streaming, Server Actions and Proxy.

## Run it locally

Requires Node.js 20.9 or later, and either npm or pnpm.

Create `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

Then install and start the dev server:

| Task | npm | pnpm |
| --- | --- | --- |
| Install the locked versions | `npm ci` | `pnpm install --frozen-lockfile` |
| Start the dev server | `npm run dev` | `pnpm dev` |
| Lint | `npm run lint` | `pnpm lint` |
| Build | `npm run build` | `pnpm build` |
| Run the build | `npm run start` | `pnpm start` |

Use one package manager at a time: delete `node_modules` before switching. The repository keeps both lockfiles, so after changing a dependency in `package.json`, update both and commit them together:

```bash
npm install --package-lock-only
pnpm install --lockfile-only
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NEWS_API_BASE_URL` | Base URL of the Vercel Daily News API |
| `NEWS_API_BYPASS_TOKEN` | Sent as `x-vercel-protection-bypass`. Server-only |

## Deploy to Vercel

Import the repository, add both variables under **Settings > Environment Variables**, and deploy. They are needed at build time too, because articles are prerendered. Canonical and Open Graph URLs use `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel provides.

## Routes

| Route | Prerendered or cached | Streamed per request |
| --- | --- | --- |
| `/` | Hero, featured grid | Breaking news, subscription status |
| `/articles/[slug]` | Headline, image, teaser, metadata | Article body or paywall, trending |
| `/search` | Heading, loading state | Search controls and results |

## Where each requirement lives

| Requirement | Code |
| --- | --- |
| Header, Footer | [`site-header.tsx`](components/site-header.tsx), [`site-footer.tsx`](components/site-footer.tsx) |
| Layout, Root Metadata | [`app/layout.tsx`](app/layout.tsx) |
| Page-Specific Metadata, Open Graph | `metadata` or `generateMetadata` in each page, with shared defaults in [`lib/site.ts`](lib/site.ts) |
| Cache Components | [`next.config.ts`](next.config.ts), and `"use cache"` in [`lib/api/articles.ts`](lib/api/articles.ts) |
| Hero Section | [`hero-section.tsx`](components/home/hero-section.tsx) |
| Breaking News Banner | [`breaking-news.tsx`](components/breaking-news.tsx) |
| Featured Articles | [`featured-articles.tsx`](components/home/featured-articles.tsx) |
| Article Header, Featured Image | [`article-header.tsx`](components/article/article-header.tsx), [`featured-image.tsx`](components/article/featured-image.tsx) |
| Article Content | [`article-content.tsx`](components/article/article-content.tsx) |
| Trending Articles | [`trending-articles.tsx`](components/article/trending-articles.tsx) |
| Subscribe CTA, Paywall UI | [`paywall.tsx`](components/article/paywall.tsx) |
| Paywall Enforcement, Full Access for Subscribers | `getArticleBody()` in [`lib/api/articles.ts`](lib/api/articles.ts) |
| Subscribe Action, Unsubscribe Action | [`app/actions/subscription.ts`](app/actions/subscription.ts) |
| Subscription Indicator | [`subscription-indicator.tsx`](components/subscription/subscription-indicator.tsx) |
| Session Persistence | Cookie set in [`app/actions/subscription.ts`](app/actions/subscription.ts), read in [`lib/subscription.ts`](lib/subscription.ts) |
| Search Input, Category Filter, Search Behavior | [`search-panel.tsx`](components/search/search-panel.tsx) |
| Search Results, Default, Empty and Loading States | [`app/search/page.tsx`](app/search/page.tsx) |
| Persistent Search State | URL parameters `q` and `category` |
| Access control in Proxy | [`proxy.ts`](proxy.ts) |

## Architecture

**Data access.** [`lib/api/client.ts`](lib/api/client.ts) holds the logic any API needs: base URL, default headers, a 10-second timeout and JSON parsing. [`lib/api/news.ts`](lib/api/news.ts) configures it for the News API. To add another API, create a file like `news.ts` with its own settings. All of it is marked `server-only`. List and preview functions return articles without their body.

**Caching.** Articles and categories use `"use cache"` with `cacheLife` and `cacheTag`. Breaking news and trending are random on every API call, so they are not cached and stream inside `<Suspense>`. Subscription status is never cached across requests.

**Paywall.** `getArticleBody()` in [`lib/api/articles.ts`](lib/api/articles.ts) checks the subscription before returning the body, so the full text never reaches a non-subscriber, either in the HTML or in the RSC payload. If the API can’t confirm the status, the body stays locked and the page says the check failed.

**Proxy.** [`proxy.ts`](proxy.ts) is a cheap first layer: it removes malformed subscription cookies and adds security headers. It does not call the API, because it also runs on prefetches, and it does not redirect, because non-subscribers should see the teaser at the same URL.

**Subscription.** Server Actions in [`app/actions/subscription.ts`](app/actions/subscription.ts) create and activate an anonymous token, keep it in an `httpOnly` cookie, and call `refresh()` to re-render the page. API tokens expire after 24 hours of inactivity. An expired token counts as not subscribed, and subscribing again creates a new one.

**Search.** The URL (`?q=&category=`) is the source of truth, so results survive a refresh and can be shared. A Client Component debounces typing and updates the URL inside a transition, and the server renders the results.

## Known trade-offs

- An unknown article URL shows the not-found page with `noindex`, but its HTTP status is 200. With Cache Components the shell is sent before the lookup finishes.
- The API takes 2 to 3 seconds per subscription call, so subscribing takes several seconds. The button shows a pending state.
- Some API image blocks have an empty `src`. They are skipped.
