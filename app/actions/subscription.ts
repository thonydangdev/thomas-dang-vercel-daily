"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { ApiError } from "@/lib/api/client";
import { newsApiRequest } from "@/lib/api/news";
import type { Subscription } from "@/lib/api/types";
import { SUBSCRIPTION_COOKIE, isValidToken } from "@/lib/subscription-cookie";

export type SubscriptionActionState = { error?: string };

const isNotFound = (error: unknown) =>
  error instanceof ApiError && error.status === 404;

async function activate(token: string) {
  await newsApiRequest<Subscription>("/subscription", {
    method: "POST",
    headers: { "x-subscription-token": token },
  });
}

async function createAndActivate(): Promise<string> {
  const { headers } = await newsApiRequest<Subscription>("/subscription/create", {
    method: "POST",
  });
  const token = headers.get("x-subscription-token") ?? undefined;
  if (!isValidToken(token)) {
    throw new Error("The API did not return a subscription token.");
  }
  await activate(token);
  return token;
}

export async function subscribe(): Promise<SubscriptionActionState> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(SUBSCRIPTION_COOKIE)?.value;

  try {
    let token: string;
    if (isValidToken(existing)) {
      try {
        await activate(existing);
        token = existing;
      } catch (error) {
        // The API drops tokens after 24 hours of inactivity: start again.
        if (!isNotFound(error)) throw error;
        token = await createAndActivate();
      }
    } else {
      token = await createAndActivate();
    }

    cookieStore.set(SUBSCRIPTION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  } catch (error) {
    console.error("Subscribe failed:", error);
    return { error: "We couldn’t subscribe you. Please try again." };
  }

  refresh();
  return {};
}

export async function unsubscribe(): Promise<SubscriptionActionState> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SUBSCRIPTION_COOKIE)?.value;

  if (isValidToken(token)) {
    try {
      await newsApiRequest<Subscription>("/subscription", {
        method: "DELETE",
        headers: { "x-subscription-token": token },
      });
    } catch (error) {
      // An expired token is already unsubscribed.
      if (!isNotFound(error)) {
        console.error("Unsubscribe failed:", error);
        return { error: "We couldn’t unsubscribe you. Please try again." };
      }
    }
  }

  cookieStore.delete(SUBSCRIPTION_COOKIE);
  refresh();
  return {};
}
