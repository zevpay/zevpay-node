import { ApiClient } from './client.js';
import { Checkout } from './resources/checkout.js';
import { DynamicPayIds } from './resources/dynamic-payid.js';
import { Invoices } from './resources/invoices.js';
import { StaticPayIds } from './resources/static-payid.js';
import { Transfers } from './resources/transfers.js';
import { VirtualAccounts } from './resources/virtual-accounts.js';
import { Wallet } from './resources/wallet.js';
import { Webhooks } from './webhooks.js';
import type { ZevPayOptions } from './types.js';

/**
 * ZevPay Node.js SDK
 *
 * @example
 * ```typescript
 * import ZevPay from '@zevpay/node';
 *
 * const zevpay = new ZevPay('sk_live_xxx');
 *
 * // Initialize a checkout session
 * const session = await zevpay.checkout.initialize({
 *   amount: 500000, // 5,000 NGN in kobo
 *   email: 'customer@example.com',
 * });
 *
 * // Verify a payment
 * const result = await zevpay.checkout.verify(session.sessionId);
 *
 * // Verify a webhook
 * const event = ZevPay.webhooks.constructEvent(rawBody, signature, webhookSecret);
 * ```
 */
export default class ZevPay {
  readonly checkout: Checkout;
  readonly transfers: Transfers;
  readonly invoices: Invoices;
  readonly staticPayId: StaticPayIds;
  readonly dynamicPayId: DynamicPayIds;
  readonly virtualAccounts: VirtualAccounts;
  readonly wallet: Wallet;

  /** Webhook signature verification utilities */
  static readonly webhooks = Webhooks;

  /**
   * Create a new ZevPay SDK instance.
   *
   * @param secretKey - Your ZevPay secret API key (starts with `sk_live_` or `sk_test_`)
   * @param options - Optional configuration
   */
  constructor(secretKey: string, options?: ZevPayOptions) {
    if (!secretKey) {
      throw new Error(
        'A ZevPay secret key is required. Get yours at https://dashboard.zevpaycheckout.com',
      );
    }

    if (!secretKey.startsWith('sk_')) {
      throw new Error(
        'Invalid API key: must be a secret key starting with "sk_live_" or "sk_test_". ' +
          'Public keys (pk_*) cannot be used server-side.',
      );
    }

    const client = new ApiClient(secretKey, options);

    this.checkout = new Checkout(client);
    this.transfers = new Transfers(client);
    this.invoices = new Invoices(client);
    this.staticPayId = new StaticPayIds(client);
    this.dynamicPayId = new DynamicPayIds(client);
    this.virtualAccounts = new VirtualAccounts(client);
    this.wallet = new Wallet(client);
  }
}

// Named exports
export { Webhooks } from './webhooks.js';
export * from './types.js';
export * from './errors.js';
