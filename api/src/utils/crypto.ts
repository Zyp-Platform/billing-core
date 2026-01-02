import crypto from 'crypto';

export function generateHmacSignature(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

export function verifyHmacSignature(payload: string, signature: string, secret: string): boolean {
  const expected = generateHmacSignature(payload, secret);

  // Use timing-safe comparison
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    // Ignore comparison errors (signatures don't match)
    return false;
  }
}

export function generateSecretKey(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}
