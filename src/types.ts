// ─── SDK Options ───

export interface ZevPayOptions {
  /** Override the base API URL. Defaults to https://api.zevpaycheckout.com */
  baseUrl?: string;
  /** Request timeout in milliseconds. Defaults to 30000 (30s) */
  timeout?: number;
  /** Max retries on 5xx / network errors. Defaults to 2 */
  maxRetries?: number;
}

// ─── Pagination ───

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ─── Checkout Sessions ───

export interface CheckoutInitializeParams {
  /** Amount in kobo (minor units). 100 kobo = 1 NGN */
  amount: number;
  /** Customer email address */
  email: string;
  /** Customer name */
  customerName?: string;
  /** Currency code. Defaults to NGN */
  currency?: string;
  /** Your unique reference for this transaction */
  reference?: string;
  /** URL to redirect after payment */
  callbackUrl?: string;
  /** Custom metadata */
  metadata?: Record<string, unknown>;
  /** Allowed payment methods */
  paymentMethods?: Array<'bank_transfer' | 'payid'>;
}

export interface CheckoutSession {
  sessionId: string;
  reference: string;
  merchantReference: string | null;
  checkoutUrl: string;
  amount: number;
  currency: string;
  expiresAt: string;
  merchantName: string;
  enabledPaymentMethods: string[];
  status?: string;
  customerEmail?: string;
  customerName?: string | null;
  callbackUrl?: string | null;
}

export interface SelectPaymentMethodParams {
  paymentMethod: 'bank_transfer' | 'payid';
}

export interface PaymentMethodSelection {
  sessionId: string;
  paymentMethod: string;
  accountNumber?: string;
  bankCode?: string;
  bankName?: string;
  payId?: string;
}

export interface CheckoutVerification {
  sessionId: string;
  reference: string;
  merchantReference: string | null;
  status: 'active' | 'completed' | 'expired' | 'failed';
  amount: number;
  currency: string;
  customerEmail: string;
  paymentMethod: string | null;
  paidAt: string | null;
}

// ─── Transfers ───

export interface TransferCreateParams {
  /** Transfer type */
  type: 'bank_transfer' | 'payid';
  /** Amount in kobo */
  amount: number;
  /** Bank account number (required for bank_transfer) */
  accountNumber?: string;
  /** Bank code (required for bank_transfer) */
  bankCode?: string;
  /** Account holder name (required for bank_transfer) */
  accountName?: string;
  /** ZevPay ID (required for payid) */
  payId?: string;
  /** Transfer description */
  narration?: string;
  /** Your unique reference */
  reference?: string;
  /** Custom metadata */
  metadata?: Record<string, unknown>;
}

export interface Transfer {
  reference: string;
  publicId: string;
  type: 'bank_transfer' | 'payid';
  status: 'completed' | 'pending' | 'failed' | 'reversed';
  amount: number;
  fees: number;
  vat: number;
  stampDuty: number;
  currency: string;
  narration: string | null;
  recipient: {
    name: string;
    bank?: string;
    accountNumber?: string;
    payId?: string;
  };
  merchantReference: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  completedAt: string | null;
}

export interface TransferListParams extends PaginationParams {
  status?: 'pending' | 'completed' | 'failed' | 'reversed';
  type?: 'bank_transfer' | 'payid';
  search?: string;
}

export type TransferList = PaginatedResponse<Transfer>;

export interface Bank {
  code: string;
  name: string;
  slug: string;
}

export interface BankResolveParams {
  accountNumber: string;
  bankCode: string;
}

export interface ResolvedAccount {
  accountName: string;
  accountNumber: string;
  bankCode: string;
}

export interface TransferChargesParams {
  amount: number;
  bankCode: string;
}

export interface TransferCharges {
  amount: number;
  fee: number;
  vat: number;
  stampDuty: number;
  total: number;
  currency: string;
}

export interface WalletBalance {
  availableBalance: number;
  currency: string;
}

// ─── Invoices ───

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceCreateParams {
  customerName: string;
  customerEmail: string;
  customerAddress?: string;
  customerCity?: string;
  customerState?: string;
  customerCountry?: string;
  lineItems: InvoiceLineItem[];
  taxRate?: number;
  dueDate: string;
  invoiceNumber?: string;
  reference?: string;
  note?: string;
  metadata?: Record<string, unknown>;
}

export interface InvoiceUpdateParams {
  customerName?: string;
  customerEmail?: string;
  customerAddress?: string;
  customerCity?: string;
  customerState?: string;
  customerCountry?: string;
  lineItems?: InvoiceLineItem[];
  taxRate?: number;
  dueDate?: string;
  invoiceNumber?: string;
  note?: string;
  metadata?: Record<string, unknown>;
}

export interface InvoicePayment {
  id: string;
  amount: number;
  paidAt: string;
  payerName: string;
  paymentChannel: string;
}

export interface Invoice {
  publicId: string;
  invoiceNumber: string | null;
  status: 'draft' | 'sent' | 'paid' | 'cancelled';
  customerName: string;
  customerEmail: string;
  customerAddress: string | null;
  customerCity: string | null;
  customerState: string | null;
  customerCountry: string | null;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  currency: string;
  dueDate: string;
  issuedAt: string;
  paidAt: string | null;
  cancelledAt: string | null;
  merchantReference: string | null;
  metadata: Record<string, unknown> | null;
  note: string | null;
  accessToken: string;
  paymentUrl: string;
  lineItems?: InvoiceLineItem[];
  payments?: InvoicePayment[];
  createdAt: string;
}

export interface InvoiceListParams extends PaginationParams {
  status?: 'draft' | 'sent' | 'paid' | 'cancelled';
  search?: string;
  customerEmail?: string;
}

export type InvoiceList = PaginatedResponse<Invoice>;

// ─── Static PayID ───

export interface StaticPayIdCreateParams {
  payId: string;
  suffix: '.spid' | '.checkout';
  name: string;
  description?: string;
}

export interface StaticPayIdUpdateParams {
  name?: string;
  description?: string;
}

export interface StaticPayId {
  id: string;
  payIdId: string;
  payId: string;
  businessId: string;
  apiKeyId: string;
  settlementPayIdId: string;
  name: string;
  description: string | null;
  suffix: string;
  source: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StaticPayIdListParams extends PaginationParams {
  search?: string;
}

export type StaticPayIdList = PaginatedResponse<StaticPayId>;

// ─── Dynamic PayID ───

export interface DynamicPayIdCreateParams {
  amount?: number;
  amountValidation?: 'A0' | 'A1' | 'A2' | 'A3' | 'A4' | 'A5';
  allowMultiplePayments?: boolean;
  expiresInMinutes?: number;
  name?: string;
  metadata?: Record<string, unknown>;
}

export interface DynamicPayId {
  id: string;
  slug: string;
  suffix: string;
  fullPayId: string;
  settlementPayIdId: string;
  creatorPayIdId: string;
  creatorType: 'business' | 'personal';
  businessId: string | null;
  name: string | null;
  amount: number | null;
  amountValidation: string;
  allowMultiplePayments: boolean;
  status: 'active' | 'completed' | 'expired' | 'deactivated';
  source: string;
  expiresAt: string | null;
  deactivatedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface DynamicPayIdListParams extends PaginationParams {
  status?: 'active' | 'completed' | 'expired' | 'deactivated';
  search?: string;
}

export type DynamicPayIdList = PaginatedResponse<DynamicPayId>;

// ─── Virtual Accounts ───

export interface VirtualAccountCreateParams {
  amount: number;
  validityMinutes?: number;
  amountValidation?: 'A0' | 'A1' | 'A2' | 'A3' | 'A4' | 'A5';
  metadata?: Record<string, unknown>;
}

export interface VirtualAccount {
  publicId: string;
  accountNumber: string;
  merchantName: string;
  provider: string;
  reference: string;
  amount: number;
  status: 'pending' | 'completed' | 'expired' | 'cancelled';
  expiresAt: string;
  completedAt: string | null;
  source: string;
  createdAt: string;
}

export interface VirtualAccountListParams extends PaginationParams {
  status?: 'pending' | 'completed' | 'expired' | 'cancelled';
}

export type VirtualAccountList = PaginatedResponse<VirtualAccount>;

// ─── Wallet ───

export interface WalletDetails {
  id: string;
  payId: string;
  name: string;
  balance: number;
  currency: string;
  createdAt: string;
}

export interface WalletUpdateParams {
  name?: string;
}

export interface WalletMember {
  payId: string;
  name: string;
  role: string;
  addedAt: string;
}

export interface WalletMemberAddParams {
  payId: string;
}

export interface WalletMemberUpdateParams {
  role?: string;
}

export interface WalletMemberListParams extends PaginationParams {}

export type WalletMemberList = PaginatedResponse<WalletMember>;

// ─── Webhooks ───

export type WebhookEventType =
  | 'charge.success'
  | 'transfer.success'
  | 'transfer.failed'
  | 'transfer.reversed'
  | 'invoice.created'
  | 'invoice.sent'
  | 'invoice.payment_received'
  | 'invoice.paid'
  | 'invoice.overdue'
  | 'invoice.cancelled';

export interface WebhookEvent<T = Record<string, unknown>> {
  event: WebhookEventType;
  data: T;
}
