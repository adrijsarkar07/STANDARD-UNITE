import { z } from "zod/v4";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(32).default("dev-secret-change-in-production-32chars!!"),
  RAZORPAY_KEY_ID: z.string().default("rzp_test_dev"),
  RAZORPAY_KEY_SECRET: z.string().default("dev_secret"),
  WHATSAPP_VERIFY_TOKEN: z.string().default("dev_verify"),
  WHATSAPP_ACCESS_TOKEN: z.string().default("dev_access"),
  WHATSAPP_PHONE_ID: z.string().default("dev_phone_id"),
  APP_URL: z.string().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().default("UniteMart"),
  NEXT_PUBLIC_APP_URL: z.string().default("http://localhost:3000"),
});

export type Env = z.infer<typeof envSchema>;

let _env: Env | null = null;

export function getEnv(): Env {
  if (_env) return _env;
  const parsed = envSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    SESSION_SECRET: process.env.SESSION_SECRET,
    RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
    WHATSAPP_VERIFY_TOKEN: process.env.WHATSAPP_VERIFY_TOKEN,
    WHATSAPP_ACCESS_TOKEN: process.env.WHATSAPP_ACCESS_TOKEN,
    WHATSAPP_PHONE_ID: process.env.WHATSAPP_PHONE_ID,
    APP_URL: process.env.APP_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  });
  if (!parsed.success) {
    console.error("❌ Environment validation failed:", parsed.error.issues);
    throw new Error("Invalid environment configuration");
  }
  _env = parsed.data;
  return _env;
}
