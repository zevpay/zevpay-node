import { vi } from 'vitest';

interface MockResponse {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
}

/**
 * Set up a mock fetch that returns the specified response.
 * Returns the mock function for assertions.
 */
export function mockFetch(response: MockResponse) {
  const mockFn = vi.fn().mockResolvedValue({
    ok: response.status >= 200 && response.status < 300,
    status: response.status,
    statusText: statusTextFor(response.status),
    json: () => Promise.resolve(response.body),
    headers: new Headers(response.headers),
  });

  vi.stubGlobal('fetch', mockFn);
  return mockFn;
}

/**
 * Set up a mock fetch that returns different responses for sequential calls.
 */
export function mockFetchSequence(responses: MockResponse[]) {
  const mockFn = vi.fn();
  responses.forEach((response, i) => {
    mockFn.mockResolvedValueOnce({
      ok: response.status >= 200 && response.status < 300,
      status: response.status,
      statusText: statusTextFor(response.status),
      json: () => Promise.resolve(response.body),
      headers: new Headers(response.headers),
    });
  });

  vi.stubGlobal('fetch', mockFn);
  return mockFn;
}

/**
 * Set up a mock fetch that rejects with a network error.
 */
export function mockFetchError(error: Error) {
  const mockFn = vi.fn().mockRejectedValue(error);
  vi.stubGlobal('fetch', mockFn);
  return mockFn;
}

/**
 * Extract the request body from a mock fetch call.
 */
export function getRequestBody(mockFn: ReturnType<typeof vi.fn>, callIndex = 0): unknown {
  const call = mockFn.mock.calls[callIndex];
  if (!call) return undefined;
  const init = call[1] as RequestInit | undefined;
  if (!init?.body) return undefined;
  return JSON.parse(init.body as string);
}

/**
 * Extract the request URL from a mock fetch call.
 */
export function getRequestUrl(mockFn: ReturnType<typeof vi.fn>, callIndex = 0): string {
  const call = mockFn.mock.calls[callIndex];
  return call?.[0] as string;
}

/**
 * Extract request headers from a mock fetch call.
 */
export function getRequestHeaders(
  mockFn: ReturnType<typeof vi.fn>,
  callIndex = 0,
): Record<string, string> {
  const call = mockFn.mock.calls[callIndex];
  const init = call?.[1] as RequestInit | undefined;
  return (init?.headers as Record<string, string>) ?? {};
}

function statusTextFor(status: number): string {
  const map: Record<number, string> = {
    200: 'OK',
    201: 'Created',
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    409: 'Conflict',
    422: 'Unprocessable Entity',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
  };
  return map[status] ?? 'Unknown';
}
