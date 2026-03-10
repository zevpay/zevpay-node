import type { ApiClient } from '../client.js';
import type {
  DynamicPayId,
  DynamicPayIdCreateParams,
  DynamicPayIdList,
  DynamicPayIdListParams,
} from '../types.js';

export class DynamicPayIds {
  constructor(private readonly client: ApiClient) {}

  /** Create a dynamic PayID */
  async create(params: DynamicPayIdCreateParams): Promise<DynamicPayId> {
    return this.client.request<DynamicPayId>('POST', '/v1/checkout/dynamic-payid', {
      amount: params.amount,
      amount_validation: params.amountValidation,
      allow_multiple_payments: params.allowMultiplePayments,
      expires_in_minutes: params.expiresInMinutes,
      name: params.name,
      metadata: params.metadata,
    });
  }

  /** List dynamic PayIDs (paginated) */
  async list(params?: DynamicPayIdListParams): Promise<DynamicPayIdList> {
    return this.client.request<DynamicPayIdList>(
      'GET',
      '/v1/checkout/dynamic-payid',
      undefined,
      {
        page: params?.page?.toString(),
        page_size: params?.pageSize?.toString(),
        status: params?.status,
        search: params?.search,
      },
    );
  }

  /** Get a dynamic PayID by ID */
  async get(id: string): Promise<DynamicPayId> {
    return this.client.request<DynamicPayId>('GET', `/v1/checkout/dynamic-payid/${id}`);
  }

  /** Deactivate a dynamic PayID */
  async deactivate(id: string): Promise<DynamicPayId> {
    return this.client.request<DynamicPayId>('DELETE', `/v1/checkout/dynamic-payid/${id}`);
  }
}
