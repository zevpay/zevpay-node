import type { ApiClient } from '../client.js';
import type {
  WalletDetails,
  WalletMember,
  WalletMemberAddParams,
  WalletMemberList,
  WalletMemberListParams,
  WalletMemberUpdateParams,
  WalletUpdateParams,
} from '../types.js';

export class Wallet {
  constructor(private readonly client: ApiClient) {}

  /** Get wallet details */
  async get(): Promise<WalletDetails> {
    return this.client.request<WalletDetails>('GET', '/v1/checkout/wallet');
  }

  /** Update wallet settings */
  async update(params: WalletUpdateParams): Promise<WalletDetails> {
    return this.client.request<WalletDetails>('PATCH', '/v1/checkout/wallet', params);
  }

  /** List wallet members (paginated) */
  async listMembers(params?: WalletMemberListParams): Promise<WalletMemberList> {
    return this.client.request<WalletMemberList>(
      'GET',
      '/v1/checkout/wallet/members',
      undefined,
      {
        page: params?.page?.toString(),
        page_size: params?.pageSize?.toString(),
      },
    );
  }

  /** Add a member to the wallet */
  async addMember(params: WalletMemberAddParams): Promise<WalletMember> {
    return this.client.request<WalletMember>('POST', '/v1/checkout/wallet/members', {
      pay_id: params.payId,
    });
  }

  /** Remove a member from the wallet */
  async removeMember(payId: string): Promise<void> {
    await this.client.request<void>('DELETE', `/v1/checkout/wallet/members/${payId}`);
  }

  /** Update a wallet member */
  async updateMember(payId: string, params: WalletMemberUpdateParams): Promise<WalletMember> {
    return this.client.request<WalletMember>(
      'PATCH',
      `/v1/checkout/wallet/members/${payId}`,
      params,
    );
  }
}
