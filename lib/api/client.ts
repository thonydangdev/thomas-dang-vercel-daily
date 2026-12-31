import "server-only";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiClientOptions = {
  /** Read on each request, so one API's missing settings can't break another. */
  config: () => { baseUrl: string; headers?: Record<string, string> };
  timeoutMs?: number;
};

export type ApiRequestInit = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
};

/**
 * Logic shared by every API integration: base URL, default headers, timeout and
 * JSON parsing. Each API has its own file (see news.ts) that supplies the
 * settings and interprets the response.
 */
export function createApiClient({
  config,
  timeoutMs = 10_000,
}: ApiClientOptions) {
  return async function request(path: string, init: ApiRequestInit = {}) {
    const { baseUrl, headers } = config();
    const response = await fetch(`${baseUrl}${path}`, {
      method: init.method,
      headers: { ...init.headers, ...headers },
      // Covers the body too. Without it, a stalled API would keep pages loading.
      signal: AbortSignal.timeout(timeoutMs),
    });

    const text = await response.text();
    let body: unknown = null;
    try {
      body = JSON.parse(text);
    } catch {
      // Not JSON, such as an HTML error page. A null body tells the caller.
    }
    return { response, body };
  };
}

export function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`${key} must be set. See .env.example.`);
  return value;
}
