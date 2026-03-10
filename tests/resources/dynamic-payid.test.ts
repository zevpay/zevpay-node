import { describe, it, expect, vi, afterEach } from 'vitest';
import ZevPay from '../../src/index.js';
import { mockFetch, getRequestBody, getRequestUrl } from '../helpers/mock-fetch.js';

afterEach(() => {
  vi.restoreAllMocks();
});

const zevpay = new ZevPay('sk_test_abc123', { baseUrl: 'https://api.test.com' });

describe('DynamicPayId', () => {
  describe('create', () => {
    it('sends correct body', async () => {
      const mock = mockFetch({
        status: 200,
        body: { id: 'dpid_123', status: 'active', fullPayId: 'test.dpay' },
      });

      await zevpay.dynamicPayId.create({
        amount: 1000000,
        amountValidation: 'A0',
        allowMultiplePayments: false,
        expiresInMinutes: 60,
        name: 'Test Payment',
      });

      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.amount).toBe(1000000);
      expect(body.amount_validation).toBe('A0');
      expect(body.allow_multiple_payments).toBe(false);
      expect(body.expires_in_minutes).toBe(60);
      expect(body.name).toBe('Test Payment');
    });
  });

  describe('list', () => {
    it('passes status filter', async () => {
      const mock = mockFetch({
        status: 200,
        body: { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 },
      });
      await zevpay.dynamicPayId.list({ status: 'active' });
      expect(getRequestUrl(mock)).toContain('status=active');
    });
  });

  describe('get', () => {
    it('calls GET /:id', async () => {
      const mock = mockFetch({ status: 200, body: { id: 'dpid_123' } });
      await zevpay.dynamicPayId.get('dpid_123');
      expect(getRequestUrl(mock)).toContain('/v1/checkout/dynamic-payid/dpid_123');
    });
  });

  describe('deactivate', () => {
    it('calls DELETE /:id', async () => {
      const mock = mockFetch({ status: 200, body: { id: 'dpid_123', status: 'deactivated' } });
      await zevpay.dynamicPayId.deactivate('dpid_123');
      expect(mock.mock.calls[0][1].method).toBe('DELETE');
    });
  });
});
