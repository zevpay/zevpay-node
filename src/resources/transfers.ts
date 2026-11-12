import type { ApiClient } from '../client.js';
import type {
  Bank,
  BankResolveParams,
  ResolvedAccount,
  Transfer,
  TransferCharges,
  TransferChargesParams,
  TransferCreateParams,
  TransferList,
  TransferListParams,
  WalletBalance,
} from '../types.js';

export class Transfers {
  constructor(private readonly client: ApiClient) {}

  /** Initiate a transfer (bank or PayID) */
  async create(params: TransferCreateParams): Promise<Transfer> {
    const body: Record<string, unknown> = {
      type: params.type,
      amount: params.amount,
      narration: params.narration,
      reference: params.reference,
      metadata: params.metadata,
    };

    if (params.type === 'bank_transfer') {
      body.account_number = params.accountNumber;
      body.bank_code = params.bankCode;
      body.account_name = params.accountName;
    } else {
      body.pay_id = params.payId;
    }

    return this.client.request<Transfer>('POST', '/v1/checkout/transfer', body);
  }

  /** List transfers (paginated) */
  async list(params?: TransferListParams): Promise<TransferList> {
    return this.client.request<TransferList>('GET', '/v1/checkout/transfer', undefined, {
      page: params?.page?.toString(),
      page_size: params?.pageSize?.toString(),
      status: params?.status,
      type: params?.type,
      search: params?.search,
    });
  }

  /** Get a transfer by reference */
  async get(reference: string): Promise<Transfer> {
    return this.client.request<Transfer>('GET', `/v1/checkout/transfer/${reference}`);
  }

  /** Verify a transfer status */
  async verify(reference: string): Promise<Transfer> {
    return this.client.request<Transfer>('GET', `/v1/checkout/transfer/${encodeURIComponent(reference)}/verify`);
  }

  /** List all supported banks */
  async listBanks(): Promise<Bank[]> {
    const res = await this.client.request<{ banks: Bank[] }>(
      'GET',
      '/v1/checkout/transfer/banks',
    );
    return res.banks;
  }

  /** Resolve a bank account (name enquiry) */
  async resolveAccount(params: BankResolveParams): Promise<ResolvedAccount> {
    return this.client.request<ResolvedAccount>('POST', '/v1/checkout/transfer/banks/resolve', {
      account_number: params.accountNumber,
      bank_code: params.bankCode,
    });
  }

  /** Calculate transfer fees */
  async calculateCharges(params: TransferChargesParams): Promise<TransferCharges> {
    return this.client.request<TransferCharges>('POST', '/v1/checkout/transfer/charges', {
      amount: params.amount,
      bank_code: params.bankCode,
    });
  }

  /** Get linked wallet balance */
  async getBalance(): Promise<WalletBalance> {
    return this.client.request<WalletBalance>('GET', '/v1/checkout/transfer/balance');
  }
}
