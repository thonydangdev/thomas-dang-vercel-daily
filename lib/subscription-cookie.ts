export const SUBSCRIPTION_COOKIE = "vd_subscription";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A cheap format check. Only the API can say whether a token is active. */
export function isValidToken(token: string | undefined): token is string {
  return token !== undefined && UUID.test(token);
}
