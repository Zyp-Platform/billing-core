export const CONSTANTS = {
  API_VERSION: 'v1',
  API_PREFIX: '/v1/credits',

  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 50,
    MAX_LIMIT: 100,
  },

  DECIMAL: {
    PRECISION: 20,
    SCALE: 2,
    ROUNDING: 4, // Decimal.ROUND_HALF_UP
  },

  WEBHOOK: {
    DEFAULT_MAX_RETRIES: 3,
    DEFAULT_BACKOFF_SECONDS: [60, 300, 900],
    SIGNATURE_HEADER: 'X-Webhook-Signature',
    EVENT_TYPE_HEADER: 'X-Webhook-Event-Type',
    DELIVERY_ID_HEADER: 'X-Webhook-Delivery-ID',
  },

  TRANSACTION: {
    IDEMPOTENCY_KEY_MAX_LENGTH: 255,
    REFERENCE_ID_MAX_LENGTH: 255,
    NOTE_MAX_LENGTH: 1000,
  },

  QUEUE: {
    WEBHOOK_DELIVERY: 'webhook-delivery',
  },
};
