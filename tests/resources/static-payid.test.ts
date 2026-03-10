import { describe, it, expect, vi, afterEach } from 'vitest';
import ZevPay from '../../src/index.js';
import { mockFetch, getRequestBody, getRequestUrl } from '../helpers/mock-fetch.js';

afterEach(() => {
  vi.restoreAllMocks();
});

const zevpay = new ZevPay('sk_test_abc123', { baseUrl: 'https://api.test.com' });

describe('StaticPayId', () => {
  describe('create', () => {
    it('sends correct body', async () => {
      const mock = mockFetch({ status: 200, body: { id: 'spid_123', isActive: true } });

      await zevpay.staticPayId.create({
        payId: 'mystore',
        suffix: '.spid',
        name: 'My Store',
        description: 'Accept payments',
      });

      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.pay_id).toBe('mystore');
      expect(body.suffix).toBe('.spid');
      expect(body.name).toBe('My Store');
    });
  });

  describe('list', () => {
    it('passes query params', async () => {
      const mock = mockFetch({
        status: 200,
        body: { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 },
      });
      await zevpay.staticPayId.list({ search: 'store' });
      expect(getRequestUrl(mock)).toContain('search=store');
    });
  });

  describe('update', () => {
    it('calls PUT', async () => {
      const mock = mockFetch({ status: 200, body: { id: 'spid_123' } });
      await zevpay.staticPayId.update('spid_123', { name: 'New Name' });

      const url = getRequestUrl(mock);
      expect(url).toContain('/v1/checkout/static-payid/spid_123');
      expect(mock.mock.calls[0][1].method).toBe('PUT');
    });
  });

  describe('deactivate', () => {
    it('calls DELETE', async () => {
      const mock = mockFetch({ status: 200, body: { id: 'spid_123', isActive: false } });
      await zevpay.staticPayId.deactivate('spid_123');
      expect(mock.mock.calls[0][1].method).toBe('DELETE');
    });
  });

  describe('reactivate', () => {
    it('calls POST /:id/reactivate', async () => {
      const mock = mockFetch({ status: 200, body: { id: 'spid_123', isActive: true } });
      await zevpay.staticPayId.reactivate('spid_123');
      expect(getRequestUrl(mock)).toContain('/reactivate');
    });
  });
});
