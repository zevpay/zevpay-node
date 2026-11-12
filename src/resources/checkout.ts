import type { ApiClient } from '../client.js';
import type {
  CheckoutInitializeParams,
  CheckoutSession,
  CheckoutVerification,
  PaymentMethodSelection,
  SelectPaymentMethodParams,
} from '../types.js';

export class Checkout {
  constructor(private readonly client: ApiClient) {}

  /** Initialize a checkout session */
  async initialize(params: CheckoutInitializeParams): Promise<CheckoutSession> {
    return this.client.request<CheckoutSession>('POST', '/v1/checkout/session/initialize', {
      amount: params.amount,
      email: params.email,
      customer_name: params.customerName,
      currency: params.currency,
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata,
      payment_methods: params.paymentMethods,
    });
  }

  /** Select a payment method for a session */
  async selectPaymentMethod(
    sessionId: string,
    params: SelectPaymentMethodParams,
  ): Promise<PaymentMethodSelection> {
    return this.client.request<PaymentMethodSelection>(
      'POST',
      `/v1/checkout/session/${sessionId}/payment-method`,
      { payment_method: params.paymentMethod },
    );
  }

  /**
   * Verify a checkout payment. Accepts the session ID, our transaction
   * reference, or your own `reference` from initialize.
   */
  async verify(idOrReference: string): Promise<CheckoutVerification> {
    return this.client.request<CheckoutVerification>(
      'GET',
      `/v1/checkout/session/${encodeURIComponent(idOrReference)}/verify`,
    );
  }

  /** Get checkout session details */
  async get(sessionId: string): Promise<CheckoutSession> {
    return this.client.request<CheckoutSession>('GET', `/v1/checkout/session/${sessionId}`);
  }
}
