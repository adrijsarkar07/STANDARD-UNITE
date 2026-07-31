import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { pool } from "@/db";
import OnboardingWizard from "@/components/onboarding/onboarding-wizard";
import Logo from "@/components/brand/logo";

export const metadata: Metadata = {
  title: "Run your wardrobe",
  description: "Personalise your Unite Mart experience with Standard Unite.",
};

export default async function OnboardingPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { rows } = await pool.query(
    "SELECT onboarding_completed FROM user_profiles WHERE user_id = $1",
    [session.id],
  );
  const done = rows[0]?.onboarding_completed;

  return (
    <main className="min-h-screen bg-primary-light/40 px-4 py-10">
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center gap-2 px-1">
          <Logo variant="icon" width={32} height={32} className="rounded-lg" />
          <span className="text-sm text-text-secondary">
            Unite Mart · <strong className="text-text">Standard Unite</strong> onboarding
          </span>
        </div>
        {done ? (
          <div className="toke-card p-8 text-center">
            <span className="text-4xl" aria-hidden="true">🎉</span>
            <h1 className="mt-4 text-xl font-bold">You&apos;re all set!</h1>
            <p className="mt-2 text-text-secondary">Your personalisation is saved. Head to your wardrobe.</p>
            <a href="/wardrobe" className="mt-6 inline-block rounded-pill bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark">
              View my wardrobe
            </a>
          </div>
        ) : (
          <OnboardingWizard />
        )}
      </div>
    </main>
  );
}
