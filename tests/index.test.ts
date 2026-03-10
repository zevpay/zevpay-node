import { describe, it, expect } from 'vitest';
import ZevPay from '../src/index.js';
import { Webhooks } from '../src/webhooks.js';

describe('ZevPay', () => {
  it('creates an instance with valid secret key', () => {
    const zevpay = new ZevPay('sk_test_abc123');
    expect(zevpay.checkout).toBeDefined();
    expect(zevpay.transfers).toBeDefined();
    expect(zevpay.invoices).toBeDefined();
    expect(zevpay.staticPayId).toBeDefined();
    expect(zevpay.dynamicPayId).toBeDefined();
    expect(zevpay.virtualAccounts).toBeDefined();
    expect(zevpay.wallet).toBeDefined();
  });

  it('throws on empty key', () => {
    expect(() => new ZevPay('')).toThrow('A ZevPay secret key is required');
  });

  it('throws on public key', () => {
    expect(() => new ZevPay('pk_live_abc123')).toThrow('must be a secret key');
  });

  it('throws on invalid key prefix', () => {
    expect(() => new ZevPay('invalid_key')).toThrow('must be a secret key');
  });

  it('exposes static webhooks', () => {
    expect(ZevPay.webhooks).toBe(Webhooks);
    expect(typeof ZevPay.webhooks.verify).toBe('function');
    expect(typeof ZevPay.webhooks.constructEvent).toBe('function');
  });
});
