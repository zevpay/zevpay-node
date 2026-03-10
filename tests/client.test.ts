import { describe, it, expect, vi, afterEach } from 'vitest';
import { ApiClient } from '../src/client.js';
import {
  ZevPayAuthenticationError,
  ZevPayValidationError,
  ZevPayNotFoundError,
  ZevPayPermissionError,
  ZevPayConflictError,
  ZevPayRateLimitError,
  ZevPayApiError,
} from '../src/errors.js';
import {
  mockFetch,
  mockFetchSequence,
  getRequestHeaders,
  getRequestUrl,
} from './helpers/mock-fetch.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ApiClient', () => {
  const client = new ApiClient('sk_test_abc123', {
    baseUrl: 'https://api.test.com',
    maxRetries: 0,
  });

  describe('request headers', () => {
    it('sends Authorization and User-Agent headers', async () => {
      const mock = mockFetch({ status: 200, body: { ok: true } });
      await client.request('GET', '/v1/test');

      const headers = getRequestHeaders(mock);
      expect(headers.Authorization).toBe('Bearer sk_test_abc123');
      expect(headers['User-Agent']).toMatch(/^zevpay-node\//);
      expect(headers['Content-Type']).toBe('application/json');
    });
  });

  describe('URL building', () => {
    it('builds URL with base and path', async () => {
      const mock = mockFetch({ status: 200, body: {} });
      await client.request('GET', '/v1/checkout/session/123');

      const url = getRequestUrl(mock);
      expect(url).toBe('https://api.test.com/v1/checkout/session/123');
    });

    it('appends query parameters', async () => {
      const mock = mockFetch({ status: 200, body: {} });
      await client.request('GET', '/v1/test', undefined, { page: '1', status: 'active' });

      const url = getRequestUrl(mock);
      expect(url).toContain('page=1');
      expect(url).toContain('status=active');
    });

    it('skips undefined query params', async () => {
      const mock = mockFetch({ status: 200, body: {} });
      await client.request('GET', '/v1/test', undefined, {
        page: '1',
        status: undefined,
      });

      const url = getRequestUrl(mock);
      expect(url).toContain('page=1');
      expect(url).not.toContain('status');
    });
  });

  describe('error mapping', () => {
    const errorBody = {
      success: false,
      error: { code: 'TEST_ERROR', message: 'Test error' },
    };

    it('throws ZevPayValidationError on 400', async () => {
      mockFetch({ status: 400, body: errorBody });
      await expect(client.request('POST', '/v1/test')).rejects.toThrow(ZevPayValidationError);
    });

    it('throws ZevPayAuthenticationError on 401', async () => {
      mockFetch({ status: 401, body: errorBody });
      await expect(client.request('GET', '/v1/test')).rejects.toThrow(
        ZevPayAuthenticationError,
      );
    });

    it('throws ZevPayPermissionError on 403', async () => {
      mockFetch({ status: 403, body: errorBody });
      await expect(client.request('GET', '/v1/test')).rejects.toThrow(ZevPayPermissionError);
    });

    it('throws ZevPayNotFoundError on 404', async () => {
      mockFetch({ status: 404, body: errorBody });
      await expect(client.request('GET', '/v1/test')).rejects.toThrow(ZevPayNotFoundError);
    });

    it('throws ZevPayConflictError on 409', async () => {
      mockFetch({ status: 409, body: errorBody });
      await expect(client.request('POST', '/v1/test')).rejects.toThrow(ZevPayConflictError);
    });

    it('throws ZevPayRateLimitError on 429', async () => {
      mockFetch({
        status: 429,
        body: {
          success: false,
          error: { code: 'RATE_LIMIT', message: 'Too many requests', details: { retry_after: 60 } },
        },
      });

      try {
        await client.request('GET', '/v1/test');
      } catch (e) {
        expect(e).toBeInstanceOf(ZevPayRateLimitError);
        expect((e as ZevPayRateLimitError).retryAfter).toBe(60);
      }
    });

    it('throws ZevPayApiError on 500', async () => {
      mockFetch({ status: 500, body: errorBody });
      await expect(client.request('GET', '/v1/test')).rejects.toThrow(ZevPayApiError);
    });

    it('includes error code and message', async () => {
      mockFetch({ status: 400, body: errorBody });

      try {
        await client.request('POST', '/v1/test');
      } catch (e) {
        expect((e as ZevPayValidationError).code).toBe('TEST_ERROR');
        expect((e as ZevPayValidationError).message).toBe('Test error');
        expect((e as ZevPayValidationError).statusCode).toBe(400);
      }
    });
  });

  describe('retries', () => {
    it('retries on 500 errors', async () => {
      const clientWithRetries = new ApiClient('sk_test_abc123', {
        baseUrl: 'https://api.test.com',
        maxRetries: 1,
      });

      const errorBody = { success: false, error: { code: 'SERVER_ERROR', message: 'Fail' } };
      const mock = mockFetchSequence([
        { status: 500, body: errorBody },
        { status: 200, body: { result: 'ok' } },
      ]);

      const result = await clientWithRetries.request('GET', '/v1/test');
      expect(result).toEqual({ result: 'ok' });
      expect(mock).toHaveBeenCalledTimes(2);
    });

    it('does not retry 4xx errors', async () => {
      const clientWithRetries = new ApiClient('sk_test_abc123', {
        baseUrl: 'https://api.test.com',
        maxRetries: 2,
      });

      const errorBody = { success: false, error: { code: 'BAD_REQUEST', message: 'Bad' } };
      const mock = mockFetch({ status: 400, body: errorBody });

      await expect(clientWithRetries.request('POST', '/v1/test')).rejects.toThrow(
        ZevPayValidationError,
      );
      expect(mock).toHaveBeenCalledTimes(1);
    });
  });
});
