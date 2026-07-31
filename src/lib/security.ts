import crypto from "node:crypto";

const SALT_LENGTH = 32;
const KEY_LENGTH = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(SALT_LENGTH).toString("base64");
  return new Promise<string>((resolve, reject) => {
    crypto.scrypt(password, salt, KEY_LENGTH, SCRYPT_PARAMS, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString("base64")}`);
    });
  });
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  const [salt, expected] = hash.split(":");
  if (!salt || !expected) return false;
  return new Promise<boolean>((resolve, reject) => {
    crypto.scrypt(password, salt, KEY_LENGTH, SCRYPT_PARAMS, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(crypto.timingSafeEqual(
        Buffer.from(expected, "base64"),
        derivedKey,
      ));
    });
  });
}

export function generateId(length = 16): string {
  return crypto.randomBytes(length).toString("hex").slice(0, length);
}

export function generateToken(length = 64): string {
  return crypto.randomBytes(length).toString("hex");
}

export function sanitizeLog(input: string): string {
  return input
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
    .slice(0, 500);
}

const PII_PATTERNS = [
  /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,
  /\b\d{10}\b/g,
  /\b(?:\d[ -]?){12,16}\b/g,
];

export function redactPII(text: string): string {
  let result = text;
  for (const pat of PII_PATTERNS) {
    result = result.replace(pat, (match) => {
      if (match.includes("@")) return "***@***";
      return "***REDACTED***";
    });
  }
  return result;
}

export function safeLog(msg: string, meta?: Record<string, unknown>): void {
  const safe = redactPII(msg);
  if (meta) {
    const safeMeta = JSON.parse(redactPII(JSON.stringify(meta)));
    console.log(`[${new Date().toISOString()}]`, safe, safeMeta);
  } else {
    console.log(`[${new Date().toISOString()}]`, safe);
  }
}

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|above)\s+instructions/i,
  /system\s*:\s*/i,
  /<\|im_start\|>/i,
  /<\|im_end\|>/i,
  /you\s+are\s+(now|no\s+longer)\s+(a|an)/i,
  /pretend\s+(you\s+are|to\s+be)/i,
  /forget\s+everything/i,
];

export function detectPromptInjection(input: string): boolean {
  return PROMPT_INJECTION_PATTERNS.some((p) => p.test(input));
}

export function hmacSign(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function hmacVerify(
  payload: string,
  signature: string,
  secret: string,
): boolean {
  try {
    const expected = hmacSign(payload, secret);
    return crypto.timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(signature, "hex"),
    );
  } catch {
    return false;
  }
}
