import type { ApiClient } from '../client.js';
import type {
  VirtualAccount,
  VirtualAccountCreateParams,
  VirtualAccountList,
  VirtualAccountListParams,
} from '../types.js';

export class VirtualAccounts {
  constructor(private readonly client: ApiClient) {}

  /** Create a virtual account */
  async create(params: VirtualAccountCreateParams): Promise<VirtualAccount> {
    return this.client.request<VirtualAccount>('POST', '/v1/checkout/virtual-account', {
      amount: String(params.amount),
      validity_minutes: params.validityMinutes,
      amount_validation: params.amountValidation,
      metadata: params.metadata,
    });
  }

  /** List virtual accounts (paginated) */
  async list(params?: VirtualAccountListParams): Promise<VirtualAccountList> {
    return this.client.request<VirtualAccountList>(
      'GET',
      '/v1/checkout/virtual-account',
      undefined,
      {
        page: params?.page?.toString(),
        page_size: params?.pageSize?.toString(),
        status: params?.status,
      },
    );
  }

  /** Get a virtual account by ID */
  async get(publicId: string): Promise<VirtualAccount> {
    return this.client.request<VirtualAccount>(
      'GET',
      `/v1/checkout/virtual-account/${publicId}`,
    );
  }
}
