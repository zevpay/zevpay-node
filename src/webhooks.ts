import { createHmac, timingSafeEqual } from 'node:crypto';
import { ZevPayWebhookSignatureError } from './errors.js';
import type { WebhookEvent } from './types.js';

export class Webhooks {
  /**
   * Verify a webhook signature.
   *
   * @param rawBody - The raw request body as a string or Buffer
   * @param signature - The value of the `x-zevpay-signature` header
   * @param secret - Your webhook secret (`whsec_*`)
   * @returns `true` if the signature is valid
   */
  static verify(rawBody: string | Buffer, signature: string, secret: string): boolean {
    const payload = typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8');
    const expected = createHmac('sha256', secret).update(payload).digest('hex');

    try {
      return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(signature, 'hex'));
    } catch {
      return false;
    }
  }

  /**
   * Verify signature and parse the webhook event.
   * Throws `ZevPayWebhookSignatureError` if the signature is invalid.
   *
   * @param rawBody - The raw request body as a string or Buffer
   * @param signature - The value of the `x-zevpay-signature` header
   * @param secret - Your webhook secret (`whsec_*`)
   * @returns Parsed webhook event
   */
  static constructEvent(
    rawBody: string | Buffer,
    signature: string,
    secret: string,
  ): WebhookEvent {
    if (!Webhooks.verify(rawBody, signature, secret)) {
      throw new ZevPayWebhookSignatureError(
        'Webhook signature verification failed. Ensure you are using the correct webhook secret.',
      );
    }

    const payload = typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8');
    return JSON.parse(payload) as WebhookEvent;
  }
}
