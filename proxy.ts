import { type NextRequest, NextResponse } from "next/server";
import { SUBSCRIPTION_COOKIE, isValidToken } from "@/lib/subscription-cookie";

/**
 * First layer of access control. Proxy runs on every request, including
 * prefetches, so it only does a cheap check: a malformed subscription cookie
 * is removed before anything renders, and the visitor is treated as a
 * non-subscriber. It doesn't redirect, because non-subscribers must still see
 * the paywalled article at the same URL.
 *
 * The real check is getArticleBody() in lib/api/articles.ts, which asks the
 * API whether the token is active before returning the full body.
 */
export function proxy(request: NextRequest) {
  const token = request.cookies.get(SUBSCRIPTION_COOKIE)?.value;
  const isMalformed = token !== undefined && !isValidToken(token);
  if (isMalformed) request.cookies.delete(SUBSCRIPTION_COOKIE);

  const response = NextResponse.next({
    request: { headers: request.headers },
  });
  if (isMalformed) response.cookies.delete(SUBSCRIPTION_COOKIE);

  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
