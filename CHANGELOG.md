# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-03-11

### Added

- Initial release
- Full REST API coverage: checkout sessions, transfers, invoices, static PayIDs, dynamic PayIDs, virtual accounts, wallet
- Webhook signature verification (`ZevPay.webhooks.verify()` and `ZevPay.webhooks.constructEvent()`)
- Typed error classes for all HTTP error codes
- Automatic retries with exponential backoff on 5xx errors
- ESM + CJS dual export
- Full TypeScript type definitions
