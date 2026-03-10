export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  correlationId?: string;
}

export class ZevPayError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: Record<string, unknown>;
  readonly correlationId?: string;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: Record<string, unknown>,
    correlationId?: string,
  ) {
    super(message);
    this.name = 'ZevPayError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.correlationId = correlationId;
  }
}

export class ZevPayAuthenticationError extends ZevPayError {
  constructor(body: ApiErrorBody) {
    super(401, body.error.code, body.error.message, body.error.details, body.correlationId);
    this.name = 'ZevPayAuthenticationError';
  }
}

export class ZevPayPermissionError extends ZevPayError {
  constructor(body: ApiErrorBody) {
    super(403, body.error.code, body.error.message, body.error.details, body.correlationId);
    this.name = 'ZevPayPermissionError';
  }
}

export class ZevPayValidationError extends ZevPayError {
  constructor(body: ApiErrorBody) {
    super(400, body.error.code, body.error.message, body.error.details, body.correlationId);
    this.name = 'ZevPayValidationError';
  }
}

export class ZevPayNotFoundError extends ZevPayError {
  constructor(body: ApiErrorBody) {
    super(404, body.error.code, body.error.message, body.error.details, body.correlationId);
    this.name = 'ZevPayNotFoundError';
  }
}

export class ZevPayConflictError extends ZevPayError {
  constructor(body: ApiErrorBody) {
    super(409, body.error.code, body.error.message, body.error.details, body.correlationId);
    this.name = 'ZevPayConflictError';
  }
}

export class ZevPayRateLimitError extends ZevPayError {
  readonly retryAfter?: number;

  constructor(body: ApiErrorBody, retryAfter?: number) {
    super(429, body.error.code, body.error.message, body.error.details, body.correlationId);
    this.name = 'ZevPayRateLimitError';
    this.retryAfter = retryAfter;
  }
}

export class ZevPayApiError extends ZevPayError {
  constructor(statusCode: number, body: ApiErrorBody) {
    super(statusCode, body.error.code, body.error.message, body.error.details, body.correlationId);
    this.name = 'ZevPayApiError';
  }
}

export class ZevPayWebhookSignatureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ZevPayWebhookSignatureError';
  }
}
