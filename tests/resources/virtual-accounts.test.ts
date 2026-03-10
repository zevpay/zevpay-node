import { describe, it, expect, vi, afterEach } from 'vitest';
import ZevPay from '../../src/index.js';
import { mockFetch, getRequestBody, getRequestUrl } from '../helpers/mock-fetch.js';

afterEach(() => {
  vi.restoreAllMocks();
});

const zevpay = new ZevPay('sk_test_abc123', { baseUrl: 'https://api.test.com' });

describe('VirtualAccounts', () => {
  describe('create', () => {
    it('sends amount as string', async () => {
      const mock = mockFetch({
        status: 200,
        body: { publicId: 'va_123', accountNumber: '1234567890' },
      });

      await zevpay.virtualAccounts.create({
        amount: 1000000,
        validityMinutes: 60,
        amountValidation: 'A0',
      });

      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.amount).toBe('1000000');
      expect(body.validity_minutes).toBe(60);
      expect(body.amount_validation).toBe('A0');
    });
  });

  describe('list', () => {
    it('passes status filter', async () => {
      const mock = mockFetch({
        status: 200,
        body: { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 },
      });
      await zevpay.virtualAccounts.list({ status: 'pending' });
      expect(getRequestUrl(mock)).toContain('status=pending');
    });
  });

  describe('get', () => {
    it('calls GET /:publicId', async () => {
      const mock = mockFetch({ status: 200, body: { publicId: 'va_123' } });
      await zevpay.virtualAccounts.get('va_123');
      expect(getRequestUrl(mock)).toContain('/v1/checkout/virtual-account/va_123');
    });
  });
});
