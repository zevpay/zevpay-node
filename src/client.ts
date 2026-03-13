import { version } from './version.js';
import {
  type ApiErrorBody,
  ZevPayApiError,
  ZevPayAuthenticationError,
  ZevPayConflictError,
  ZevPayError,
  ZevPayNotFoundError,
  ZevPayPermissionError,
  ZevPayRateLimitError,
  ZevPayValidationError,
} from './errors.js';
import type { ZevPayOptions } from './types.js';

const DEFAULT_BASE_URL = 'https://api.zevpaycheckout.com';
const DEFAULT_TIMEOUT = 30_000;
const DEFAULT_MAX_RETRIES = 2;

export class ApiClient {
  private readonly baseUrl: string;
  private readonly secretKey: string;
  private readonly timeout: number;
  private readonly maxRetries: number;

  constructor(secretKey: string, options?: ZevPayOptions) {
    this.secretKey = secretKey;
    this.baseUrl = (options?.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.timeout = options?.timeout ?? DEFAULT_TIMEOUT;
    this.maxRetries = options?.maxRetries ?? DEFAULT_MAX_RETRIES;
  }

  async request<T>(
    method: string,
    path: string,
    body?: unknown,
    query?: Record<string, string | undefined>,
  ): Promise<T> {
    const url = this.buildUrl(path, query);
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.secretKey}`,
      'Content-Type': 'application/json',
      'User-Agent': `zevpay-node/${version}`,
    };

    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      if (attempt > 0) {
        const delay = Math.min(1000 * 2 ** (attempt - 1), 8000);
        await sleep(delay);
      }

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeout);

        const response = await fetch(url, {
          method,
          headers,
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timer);

        if (response.ok) {
          const json = (await response.json()) as Record<string, unknown>;
          return (json.data ?? json) as T;
        }

        const errorBody = await parseErrorBody(response);

        // Don't retry client errors (4xx) — only retry 5xx
        if (response.status < 500) {
          throw mapError(response.status, errorBody, response);
        }

        // 5xx — retry
        lastError = mapError(response.status, errorBody, response);
      } catch (error: unknown) {
        if (error instanceof ZevPayError) {
          // Client error (4xx) — don't retry
          if (error.statusCode < 500) throw error;
          lastError = error;
        } else if (
          typeof DOMException !== 'undefined' &&
          error instanceof DOMException &&
          error.name === 'AbortError'
        ) {
          lastError = new ZevPayError(0, 'TIMEOUT', `Request timed out after ${this.timeout}ms`);
        } else {
          lastError = error instanceof Error ? error : new Error(String(error));
        }
      }
    }

    throw lastError ?? new ZevPayError(0, 'UNKNOWN', 'Request failed');
  }

  private buildUrl(path: string, query?: Record<string, string | undefined>): string {
    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined) {
          url.searchParams.set(key, value);
        }
      }
    }
    return url.toString();
  }
}

async function parseErrorBody(response: Response): Promise<ApiErrorBody> {
  try {
    return (await response.json()) as ApiErrorBody;
  } catch {
    return {
      success: false,
      error: {
        code: 'UNKNOWN',
        message: `HTTP ${response.status}: ${response.statusText}`,
      },
    };
  }
}

function mapError(status: number, body: ApiErrorBody, _response: Response): ZevPayError {
  switch (status) {
    case 400:
      return new ZevPayValidationError(body);
    case 401:
      return new ZevPayAuthenticationError(body);
    case 403:
      return new ZevPayPermissionError(body);
    case 404:
      return new ZevPayNotFoundError(body);
    case 409:
      return new ZevPayConflictError(body);
    case 429: {
      const retryAfter = body.error.details?.retry_after as number | undefined;
      return new ZevPayRateLimitError(body, retryAfter);
    }
    default:
      return new ZevPayApiError(status, body);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
