import { describe, it, expect, vi, afterEach } from 'vitest';
import ZevPay from '../../src/index.js';
import { mockFetch, getRequestBody, getRequestUrl } from '../helpers/mock-fetch.js';

afterEach(() => {
  vi.restoreAllMocks();
});

const zevpay = new ZevPay('sk_test_abc123', { baseUrl: 'https://api.test.com' });

describe('Invoices', () => {
  describe('create', () => {
    it('sends correct body with snake_case', async () => {
      const mock = mockFetch({
        status: 200,
        body: { publicId: 'inv_123', status: 'draft' },
      });

      await zevpay.invoices.create({
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        lineItems: [{ description: 'Web Design', quantity: 1, unitPrice: 5000000 }],
        taxRate: 7.5,
        dueDate: '2026-04-01',
      });

      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.customer_name).toBe('John Doe');
      expect(body.customer_email).toBe('john@example.com');
      expect(body.tax_rate).toBe(7.5);
      expect(body.due_date).toBe('2026-04-01');
      expect((body.line_items as Array<Record<string, unknown>>)[0].unit_price).toBe(5000000);
    });
  });

  describe('list', () => {
    it('passes filter params', async () => {
      const mock = mockFetch({
        status: 200,
        body: { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 },
      });

      await zevpay.invoices.list({ status: 'sent', customerEmail: 'test@test.com' });
      const url = getRequestUrl(mock);
      expect(url).toContain('status=sent');
      expect(url).toContain('customer_email=test%40test.com');
    });
  });

  describe('get', () => {
    it('calls GET /v1/checkout/invoice/:id', async () => {
      const mock = mockFetch({ status: 200, body: { publicId: 'inv_123' } });
      await zevpay.invoices.get('inv_123');
      expect(getRequestUrl(mock)).toContain('/v1/checkout/invoice/inv_123');
    });
  });

  describe('update', () => {
    it('sends PATCH with only changed fields', async () => {
      const mock = mockFetch({ status: 200, body: { publicId: 'inv_123' } });
      await zevpay.invoices.update('inv_123', { customerName: 'Jane Doe' });

      const body = getRequestBody(mock) as Record<string, unknown>;
      expect(body.customer_name).toBe('Jane Doe');
      expect(body).not.toHaveProperty('customer_email');
    });
  });

  describe('send', () => {
    it('calls POST /v1/checkout/invoice/:id/send', async () => {
      const mock = mockFetch({ status: 200, body: { publicId: 'inv_123', status: 'sent' } });
      const result = await zevpay.invoices.send('inv_123');
      expect(getRequestUrl(mock)).toContain('/v1/checkout/invoice/inv_123/send');
      expect(result.status).toBe('sent');
    });
  });

  describe('cancel', () => {
    it('calls POST /v1/checkout/invoice/:id/cancel', async () => {
      const mock = mockFetch({ status: 200, body: { publicId: 'inv_123', status: 'cancelled' } });
      await zevpay.invoices.cancel('inv_123');
      expect(getRequestUrl(mock)).toContain('/v1/checkout/invoice/inv_123/cancel');
    });
  });
});
