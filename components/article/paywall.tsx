import { InlineText } from "./inline-text";
import { SubscriptionForm } from "@/components/subscription/subscription-form";

/**
 * The paywalled version of an article: a teaser, then a call to subscribe.
 * It never receives the full article content.
 */
export function Paywall({
  slug,
  teaser,
  status,
}: {
  slug: string;
  teaser: string;
  status: "inactive" | "unknown";
}) {
  return (
    <>
      <div className="mask-b-from-20%">
        <Teaser text={teaser} />
      </div>
      <section
        aria-labelledby="paywall"
        className="mt-6 flex flex-col items-center gap-4 rounded-lg border border-border bg-subtle px-6 py-10 text-center"
      >
        {status === "inactive" ? (
          <SubscribeCta />
        ) : (
          <SubscriptionCheckFailed slug={slug} />
        )}
      </section>
    </>
  );
}

export function Teaser({ text }: { text: string }) {
  return (
    <p className="text-lg leading-relaxed wrap-break-word whitespace-pre-line">
      <InlineText text={text} />
    </p>
  );
}

function SubscribeCta() {
  return (
    <>
      <h2 id="paywall" className="text-2xl font-bold tracking-tight text-balance">
        Subscribe to keep reading
      </h2>
      <p className="max-w-md text-pretty text-muted">
        This story is for Vercel Daily subscribers. Get full access to every
        article, with no account needed.
      </p>
      <SubscriptionForm intent="subscribe" />
    </>
  );
}

/** The API couldn't confirm the status, so the article stays locked. */
function SubscriptionCheckFailed({ slug }: { slug: string }) {
  return (
    <>
      <h2 id="paywall" className="text-2xl font-bold tracking-tight text-balance">
        We couldn’t check your subscription
      </h2>
      <p className="max-w-md text-pretty text-muted">
        If you’re subscribed, you haven’t lost access. Please try again in a
        moment.
      </p>
      {/* A plain link reloads the page, which repeats the check. */}
      <a href={`/articles/${slug}`} className="btn btn-primary">
        Try again
      </a>
    </>
  );
}
