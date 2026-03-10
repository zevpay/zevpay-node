import type { ApiClient } from '../client.js';
import type {
  StaticPayId,
  StaticPayIdCreateParams,
  StaticPayIdList,
  StaticPayIdListParams,
  StaticPayIdUpdateParams,
} from '../types.js';

export class StaticPayIds {
  constructor(private readonly client: ApiClient) {}

  /** Create a static PayID */
  async create(params: StaticPayIdCreateParams): Promise<StaticPayId> {
    return this.client.request<StaticPayId>('POST', '/v1/checkout/static-payid', {
      pay_id: params.payId,
      suffix: params.suffix,
      name: params.name,
      description: params.description,
    });
  }

  /** List static PayIDs (paginated) */
  async list(params?: StaticPayIdListParams): Promise<StaticPayIdList> {
    return this.client.request<StaticPayIdList>('GET', '/v1/checkout/static-payid', undefined, {
      page: params?.page?.toString(),
      page_size: params?.pageSize?.toString(),
      search: params?.search,
    });
  }

  /** Get a static PayID by ID */
  async get(id: string): Promise<StaticPayId> {
    return this.client.request<StaticPayId>('GET', `/v1/checkout/static-payid/${id}`);
  }

  /** Update a static PayID */
  async update(id: string, params: StaticPayIdUpdateParams): Promise<StaticPayId> {
    return this.client.request<StaticPayId>('PUT', `/v1/checkout/static-payid/${id}`, {
      name: params.name,
      description: params.description,
    });
  }

  /** Deactivate a static PayID */
  async deactivate(id: string): Promise<StaticPayId> {
    return this.client.request<StaticPayId>('DELETE', `/v1/checkout/static-payid/${id}`);
  }

  /** Reactivate a static PayID */
  async reactivate(id: string): Promise<StaticPayId> {
    return this.client.request<StaticPayId>(
      'POST',
      `/v1/checkout/static-payid/${id}/reactivate`,
    );
  }
}
