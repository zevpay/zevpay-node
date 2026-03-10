import { describe, it, expect, vi, afterEach } from 'vitest';
import ZevPay from '../../src/index.js';
import { mockFetch, getRequestBody, getRequestUrl } from '../helpers/mock-fetch.js';

afterEach(() => {
  vi.restoreAllMocks();
});

const zevpay = new ZevPay('sk_test_abc123', { baseUrl: 'https://api.test.com' });

describe('Wallet', () => {
  describe('get', () => {
    it('calls GET /v1/checkout/wallet', async () => {
      const mock = mockFetch({
        status: 200,
        body: { id: 'wal_123', payId: 'mystore.wal', balance: 5000000 },
      });
      const wallet = await zevpay.wallet.get();
      expect(getRequestUrl(mock)).toContain('/v1/checkout/wallet');
      expect(wallet.balance).toBe(5000000);
    });
  });

  describe('update', () => {
    it('sends PATCH', async () => {
      const mock = mockFetch({ status: 200, body: { id: 'wal_123', name: 'New Name' } });
      await zevpay.wallet.update({ name: 'New Name' });
      expect(mock.mock.calls[0][1].method).toBe('PATCH');
    });
  });

  describe('listMembers', () => {
    it('calls GET /v1/checkout/wallet/members', async () => {
      const mock = mockFetch({
        status: 200,
        body: { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 },
      });
      await zevpay.wallet.listMembers();
      expect(getRequestUrl(mock)).toContain('/v1/checkout/wallet/members');
    });
  });

  describe('addMember', () => {
    it('sends pay_id', async () => {
      const mock = mockFetch({
        status: 200,
        body: { payId: 'johndoe', name: 'John Doe' },
      });
      await zevpay.wallet.addMember({ payId: 'johndoe' });
      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.pay_id).toBe('johndoe');
    });
  });

  describe('removeMember', () => {
    it('calls DELETE /members/:payId', async () => {
      const mock = mockFetch({ status: 200, body: {} });
      await zevpay.wallet.removeMember('johndoe');
      expect(getRequestUrl(mock)).toContain('/v1/checkout/wallet/members/johndoe');
      expect(mock.mock.calls[0][1].method).toBe('DELETE');
    });
  });

  describe('updateMember', () => {
    it('calls PATCH /members/:payId', async () => {
      const mock = mockFetch({ status: 200, body: { payId: 'johndoe' } });
      await zevpay.wallet.updateMember('johndoe', { role: 'admin' });
      expect(mock.mock.calls[0][1].method).toBe('PATCH');
    });
  });
});
