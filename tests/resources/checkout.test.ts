import { describe, it, expect, vi, afterEach } from 'vitest';
import ZevPay from '../../src/index.js';
import { mockFetch, getRequestBody, getRequestUrl } from '../helpers/mock-fetch.js';

afterEach(() => {
  vi.restoreAllMocks();
});

const zevpay = new ZevPay('sk_test_abc123', { baseUrl: 'https://api.test.com' });

describe('Checkout', () => {
  describe('initialize', () => {
    it('sends correct request body', async () => {
      const mock = mockFetch({
        status: 200,
        body: { sessionId: 'ses_123', checkoutUrl: 'https://checkout.test.com/ses_123' },
      });

      await zevpay.checkout.initialize({
        amount: 500000,
        email: 'test@example.com',
        customerName: 'John Doe',
        reference: 'ORD-123',
        callbackUrl: 'https://mysite.com/cb',
        metadata: { orderId: '123' },
      });

      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.amount).toBe(500000);
      expect(body.email).toBe('test@example.com');
      expect(body.customer_name).toBe('John Doe');
      expect(body.reference).toBe('ORD-123');
      expect(body.callback_url).toBe('https://mysite.com/cb');
      expect(body.metadata).toEqual({ orderId: '123' });
    });

    it('calls POST /v1/checkout/session/initialize', async () => {
      const mock = mockFetch({ status: 200, body: { sessionId: 'ses_123' } });
      await zevpay.checkout.initialize({ amount: 100, email: 'a@b.com' });

      const url = getRequestUrl(mock);
      expect(url).toContain('/v1/checkout/session/initialize');
    });
  });

  describe('verify', () => {
    it('calls GET /v1/checkout/session/:id/verify', async () => {
      const mock = mockFetch({
        status: 200,
        body: { sessionId: 'ses_123', status: 'completed' },
      });

      const result = await zevpay.checkout.verify('ses_123');
      const url = getRequestUrl(mock);
      expect(url).toContain('/v1/checkout/session/ses_123/verify');
      expect(result.status).toBe('completed');
    });
  });

  describe('get', () => {
    it('calls GET /v1/checkout/session/:id', async () => {
      const mock = mockFetch({ status: 200, body: { sessionId: 'ses_456' } });
      await zevpay.checkout.get('ses_456');

      const url = getRequestUrl(mock);
      expect(url).toContain('/v1/checkout/session/ses_456');
      expect(url).not.toContain('verify');
    });
  });

  describe('selectPaymentMethod', () => {
    it('sends correct payment method', async () => {
      const mock = mockFetch({
        status: 200,
        body: { sessionId: 'ses_123', paymentMethod: 'bank_transfer' },
      });

      await zevpay.checkout.selectPaymentMethod('ses_123', {
        paymentMethod: 'bank_transfer',
      });

      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.payment_method).toBe('bank_transfer');
    });
  });
});
