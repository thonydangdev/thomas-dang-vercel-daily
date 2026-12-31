import "server-only";
import {
  ApiError,
  type ApiRequestInit,
  createApiClient,
  requireEnv,
} from "./client";
import type { ApiResponse, Pagination } from "./types";

const request = createApiClient({
  config: () => ({
    baseUrl: requireEnv("NEWS_API_BASE_URL"),
    headers: {
      "x-vercel-protection-bypass": requireEnv("NEWS_API_BYPASS_TOKEN"),
    },
  }),
});

type NewsApiResult<T> = { data: T; pagination?: Pagination; headers: Headers };

/** Calls the News API and unwraps its `{ success, data, meta }` envelope. */
export async function newsApiRequest<T>(
  path: string,
  init?: ApiRequestInit,
): Promise<NewsApiResult<T>> {
  const { response, body } = await request(path, init);
  const result = body as ApiResponse<T> | null;

  if (!response.ok || !result?.success) {
    const error = result && !result.success ? result.error : undefined;
    throw new ApiError(
      response.status,
      error?.code ?? "UNKNOWN",
      error?.message ?? `News API responded with ${response.status}`,
    );
  }

  return {
    data: result.data,
    pagination: result.meta?.pagination,
    headers: response.headers,
  };
}
