import { describe, it, expect } from 'vitest';
import { createHmac } from 'node:crypto';
import { Webhooks } from '../src/webhooks.js';
import { ZevPayWebhookSignatureError } from '../src/errors.js';

const SECRET = 'whsec_test_secret_123';

function sign(body: string, secret: string = SECRET): string {
  return createHmac('sha256', secret).update(body).digest('hex');
}

describe('Webhooks', () => {
  const payload = JSON.stringify({
    event: 'charge.success',
    data: {
      reference: 'TXN-123',
      amount: 500000,
      status: 'completed',
    },
  });

  describe('verify', () => {
    it('returns true for valid signature', () => {
      const signature = sign(payload);
      expect(Webhooks.verify(payload, signature, SECRET)).toBe(true);
    });

    it('returns false for invalid signature', () => {
      expect(Webhooks.verify(payload, 'invalid_hex', SECRET)).toBe(false);
    });

    it('returns false for wrong secret', () => {
      const signature = sign(payload, 'wrong_secret');
      expect(Webhooks.verify(payload, signature, SECRET)).toBe(false);
    });

    it('works with Buffer input', () => {
      const buffer = Buffer.from(payload, 'utf8');
      const signature = sign(payload);
      expect(Webhooks.verify(buffer, signature, SECRET)).toBe(true);
    });

    it('returns false for tampered payload', () => {
      const signature = sign(payload);
      const tampered = payload.replace('500000', '999999');
      expect(Webhooks.verify(tampered, signature, SECRET)).toBe(false);
    });
  });

  describe('constructEvent', () => {
    it('returns parsed event on valid signature', () => {
      const signature = sign(payload);
      const event = Webhooks.constructEvent(payload, signature, SECRET);

      expect(event.event).toBe('charge.success');
      expect(event.data).toEqual({
        reference: 'TXN-123',
        amount: 500000,
        status: 'completed',
      });
    });

    it('throws ZevPayWebhookSignatureError on invalid signature', () => {
      expect(() => {
        Webhooks.constructEvent(payload, 'bad_signature', SECRET);
      }).toThrow(ZevPayWebhookSignatureError);
    });

    it('throws ZevPayWebhookSignatureError on wrong secret', () => {
      const signature = sign(payload, 'wrong_secret');
      expect(() => {
        Webhooks.constructEvent(payload, signature, SECRET);
      }).toThrow(ZevPayWebhookSignatureError);
    });
  });
});
