import { SubscriptionForm } from "./subscription-form";
import { getSubscriptionStatus } from "@/lib/subscription";

/** The header's subscription status: Subscribe, or Subscribed + Unsubscribe. */
export async function SubscriptionIndicator() {
  const status = await getSubscriptionStatus();
  if (status === "inactive") {
    return <SubscriptionForm key="subscribe" intent="subscribe" />;
  }
  if (status === "unknown") {
    return <p className="text-right text-sm text-muted">Status unavailable</p>;
  }

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {/* Phones show only the tick. The text stays available to screen readers. */}
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 p-1 text-xs font-medium text-emerald-800 sm:px-2.5">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="size-4"
        >
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
        <span className="sr-only sm:not-sr-only">Subscribed</span>
      </span>
      <SubscriptionForm
        key="unsubscribe"
        intent="unsubscribe"
        variant="secondary"
      />
    </div>
  );
}
