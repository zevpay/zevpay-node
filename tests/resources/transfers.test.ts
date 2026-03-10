import { describe, it, expect, vi, afterEach } from 'vitest';
import ZevPay from '../../src/index.js';
import { mockFetch, getRequestBody, getRequestUrl } from '../helpers/mock-fetch.js';

afterEach(() => {
  vi.restoreAllMocks();
});

const zevpay = new ZevPay('sk_test_abc123', { baseUrl: 'https://api.test.com' });

describe('Transfers', () => {
  describe('create (bank_transfer)', () => {
    it('sends bank transfer fields', async () => {
      const mock = mockFetch({
        status: 200,
        body: { reference: 'TXN-123', status: 'pending' },
      });

      await zevpay.transfers.create({
        type: 'bank_transfer',
        amount: 1000000,
        accountNumber: '0123456789',
        bankCode: '044',
        accountName: 'John Doe',
        narration: 'Payout',
        reference: 'TXN-123',
      });

      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.type).toBe('bank_transfer');
      expect(body.amount).toBe(1000000);
      expect(body.account_number).toBe('0123456789');
      expect(body.bank_code).toBe('044');
      expect(body.account_name).toBe('John Doe');
      expect(body.narration).toBe('Payout');
    });
  });

  describe('create (payid)', () => {
    it('sends PayID fields', async () => {
      const mock = mockFetch({
        status: 200,
        body: { reference: 'TXN-456', status: 'completed' },
      });

      await zevpay.transfers.create({
        type: 'payid',
        amount: 500000,
        payId: 'johndoe',
      });

      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.type).toBe('payid');
      expect(body.pay_id).toBe('johndoe');
      expect(body.account_number).toBeUndefined();
    });
  });

  describe('list', () => {
    it('passes query params', async () => {
      const mock = mockFetch({
        status: 200,
        body: { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 },
      });

      await zevpay.transfers.list({ page: 2, pageSize: 10, status: 'completed' });
      const url = getRequestUrl(mock);
      expect(url).toContain('page=2');
      expect(url).toContain('page_size=10');
      expect(url).toContain('status=completed');
    });
  });

  describe('get', () => {
    it('calls GET /v1/checkout/transfer/:ref', async () => {
      const mock = mockFetch({ status: 200, body: { reference: 'TXN-123' } });
      await zevpay.transfers.get('TXN-123');
      expect(getRequestUrl(mock)).toContain('/v1/checkout/transfer/TXN-123');
    });
  });

  describe('verify', () => {
    it('calls GET /v1/checkout/transfer/:ref/verify', async () => {
      const mock = mockFetch({ status: 200, body: { reference: 'TXN-123', status: 'completed' } });
      await zevpay.transfers.verify('TXN-123');
      expect(getRequestUrl(mock)).toContain('/v1/checkout/transfer/TXN-123/verify');
    });
  });

  describe('listBanks', () => {
    it('returns banks array', async () => {
      mockFetch({
        status: 200,
        body: { banks: [{ code: '044', name: 'Access Bank', slug: 'access-bank' }] },
      });

      const banks = await zevpay.transfers.listBanks();
      expect(banks).toHaveLength(1);
      expect(banks[0].code).toBe('044');
    });
  });

  describe('resolveAccount', () => {
    it('sends correct body', async () => {
      const mock = mockFetch({
        status: 200,
        body: { accountName: 'John Doe', accountNumber: '0123456789', bankCode: '044' },
      });

      await zevpay.transfers.resolveAccount({
        accountNumber: '0123456789',
        bankCode: '044',
      });

      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.account_number).toBe('0123456789');
      expect(body.bank_code).toBe('044');
    });
  });

  describe('calculateCharges', () => {
    it('returns fee breakdown', async () => {
      mockFetch({
        status: 200,
        body: { amount: 1000000, fee: 5000, vat: 500, stampDuty: 100, total: 1005600, currency: 'NGN' },
      });

      const charges = await zevpay.transfers.calculateCharges({ amount: 1000000, bankCode: '044' });
      expect(charges.fee).toBe(5000);
      expect(charges.currency).toBe('NGN');
    });
  });

  describe('getBalance', () => {
    it('returns balance', async () => {
      mockFetch({ status: 200, body: { availableBalance: 50000000, currency: 'NGN' } });
      const balance = await zevpay.transfers.getBalance();
      expect(balance.availableBalance).toBe(50000000);
    });
  });
});
