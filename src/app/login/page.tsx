import type { Metadata } from "next";
import AuthForm from "@/components/auth-form";
import Logo from "@/components/brand/logo";
import { BRAND } from "@/lib/tokens";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in or create your Unite Mart account. Personalise your wardrobe with Standard Unite.",
};

interface Props {
  searchParams: Promise<{ mode?: string }>;
}

export default async function LoginPage({ searchParams }: Props) {
  const { mode } = await searchParams;
  const isRegister = mode === "register";

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-primary-light/40 px-4 py-12">
      <div className="absolute left-0 top-0 w-full border-b border-border bg-background/80 py-3 text-center">
        <span className="inline-flex items-center gap-2 text-sm text-text-secondary">
          <Logo variant="icon" width={24} height={24} className="rounded-full" />
          Meet <strong className="text-text">{BRAND.assistant}</strong> — your personal shopper on{" "}
          <strong className="text-primary-dark">{BRAND.name}</strong>
        </span>
      </div>
      <div className="relative">
        <AuthForm mode={isRegister ? "register" : "login"} />
      </div>
    </main>
  );
}
