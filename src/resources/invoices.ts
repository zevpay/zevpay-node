import type { ApiClient } from '../client.js';
import type {
  Invoice,
  InvoiceCreateParams,
  InvoiceList,
  InvoiceListParams,
  InvoiceUpdateParams,
} from '../types.js';

export class Invoices {
  constructor(private readonly client: ApiClient) {}

  /** Create an invoice */
  async create(params: InvoiceCreateParams): Promise<Invoice> {
    return this.client.request<Invoice>('POST', '/v1/checkout/invoice', {
      customer_name: params.customerName,
      customer_email: params.customerEmail,
      customer_address: params.customerAddress,
      customer_city: params.customerCity,
      customer_state: params.customerState,
      customer_country: params.customerCountry,
      line_items: params.lineItems.map((item) => ({
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      })),
      tax_rate: params.taxRate,
      due_date: params.dueDate,
      invoice_number: params.invoiceNumber,
      reference: params.reference,
      note: params.note,
      metadata: params.metadata,
    });
  }

  /** List invoices (paginated) */
  async list(params?: InvoiceListParams): Promise<InvoiceList> {
    return this.client.request<InvoiceList>('GET', '/v1/checkout/invoice', undefined, {
      page: params?.page?.toString(),
      page_size: params?.pageSize?.toString(),
      status: params?.status,
      search: params?.search,
      customer_email: params?.customerEmail,
    });
  }

  /** Get an invoice by ID */
  async get(publicId: string): Promise<Invoice> {
    return this.client.request<Invoice>('GET', `/v1/checkout/invoice/${publicId}`);
  }

  /** Update a draft invoice */
  async update(publicId: string, params: InvoiceUpdateParams): Promise<Invoice> {
    const body: Record<string, unknown> = {};
    if (params.customerName !== undefined) body.customer_name = params.customerName;
    if (params.customerEmail !== undefined) body.customer_email = params.customerEmail;
    if (params.customerAddress !== undefined) body.customer_address = params.customerAddress;
    if (params.customerCity !== undefined) body.customer_city = params.customerCity;
    if (params.customerState !== undefined) body.customer_state = params.customerState;
    if (params.customerCountry !== undefined) body.customer_country = params.customerCountry;
    if (params.lineItems !== undefined) {
      body.line_items = params.lineItems.map((item) => ({
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      }));
    }
    if (params.taxRate !== undefined) body.tax_rate = params.taxRate;
    if (params.dueDate !== undefined) body.due_date = params.dueDate;
    if (params.invoiceNumber !== undefined) body.invoice_number = params.invoiceNumber;
    if (params.note !== undefined) body.note = params.note;
    if (params.metadata !== undefined) body.metadata = params.metadata;

    return this.client.request<Invoice>('PATCH', `/v1/checkout/invoice/${publicId}`, body);
  }

  /** Send an invoice (transitions draft → sent) */
  async send(publicId: string): Promise<Invoice> {
    return this.client.request<Invoice>('POST', `/v1/checkout/invoice/${publicId}/send`);
  }

  /** Cancel an invoice */
  async cancel(publicId: string): Promise<Invoice> {
    return this.client.request<Invoice>('POST', `/v1/checkout/invoice/${publicId}/cancel`);
  }
}
