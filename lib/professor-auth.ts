import { scryptSync, timingSafeEqual } from "crypto";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

interface AttemptRecord {
  count: number;
  resetAt: number;
}

const attemptStore = new Map<string, AttemptRecord>();

export function checkProfessorRateLimit(clientKey: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const record = attemptStore.get(clientKey);
  if (!record || now >= record.resetAt) {
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (record.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedProfessorAttempt(clientKey: string): void {
  const now = Date.now();
  const record = attemptStore.get(clientKey);
  if (!record || now >= record.resetAt) {
    attemptStore.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    record.count += 1;
    attemptStore.set(clientKey, record);
  }
}

export function clearProfessorAttempts(clientKey: string): void {
  attemptStore.delete(clientKey);
}

export function verifyProfessorPassword(candidate: string): boolean {
  if (!candidate) return false;

  const configuredHash = process.env.PROFESSOR_PASSWORD_HASH?.trim();
  if (configuredHash && configuredHash.startsWith("scrypt:")) {
    const parts = configuredHash.split(":");
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    try {
      const derived = scryptSync(candidate, salt, 64);
      const expected = Buffer.from(expectedHex, "hex");
      if (derived.length !== expected.length) return false;
      return timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }

  const plainEnv = process.env.PROFESSOR_PASSWORD;
  if (!plainEnv) return false;

  const a = Buffer.from(candidate);
  const b = Buffer.from(plainEnv);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
