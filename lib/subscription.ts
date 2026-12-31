import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { ApiError } from "@/lib/api/client";
import { newsApiRequest } from "@/lib/api/news";
import type { Subscription } from "@/lib/api/types";
import { SUBSCRIPTION_COOKIE, isValidToken } from "./subscription-cookie";

/** "unknown" means the check failed. Never treat it as subscribed. */
export type SubscriptionStatus = "active" | "inactive" | "unknown";

/**
 * Asks the API whether this visitor has an active subscription.
 * React's cache() shares one lookup between the header, the hero and the
 * paywall within a request. It is never cached across requests.
 */
export const getSubscriptionStatus = cache(async (): Promise<SubscriptionStatus> => {
  const token = (await cookies()).get(SUBSCRIPTION_COOKIE)?.value;
  if (!isValidToken(token)) return "inactive";

  // Next.js can prerender a per-session shell in which cookies are known.
  // Stop here in that case: the live status belongs to a real request.
  await connection();

  try {
    const { data } = await newsApiRequest<Subscription>("/subscription", {
      headers: { "x-subscription-token": token },
    });
    return data.status === "active" ? "active" : "inactive";
  } catch (error) {
    // 404 means the token expired.
    if (error instanceof ApiError && error.status === 404) return "inactive";
    console.error("Subscription lookup failed:", error);
    return "unknown";
  }
});
