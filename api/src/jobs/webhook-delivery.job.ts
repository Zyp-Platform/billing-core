/**
 * Webhook Delivery Worker
 * Handles async delivery of webhook notifications to external systems
 */

export function createWebhookWorker() {
  return {
    async close() {
      // Clean up worker resources
      return Promise.resolve();
    },
  };
}
