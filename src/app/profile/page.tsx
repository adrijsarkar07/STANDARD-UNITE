import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, destroySession } from "@/lib/session";
import { pool } from "@/db";
import ProfileEditor from "@/components/profile-editor";
import PreferencesPanel from "@/components/onboarding/preferences-panel";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Manage your Unite Mart account and personalisation preferences.",
};

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { rows } = await pool.query(
    `SELECT up.wardrobe_strategy, up.onboarding_completed, up.personalization_consent,
            up.city, c.cohort
     FROM user_profiles up
     LEFT JOIN cohort_assignments c ON c.user_id = up.user_id
     WHERE up.user_id = $1`,
    [session.id],
  );
  const prefs = rows[0] ?? {};

  const roleLabel = session.role.charAt(0).toUpperCase() + session.role.slice(1);

  async function handleLogout() {
    "use server";
    await destroySession();
    redirect("/login");
  }

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-primary-light/30 px-4 py-10">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="toke-card flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <Logo variant="icon" width={56} height={56} className="rounded-2xl" />
              <div>
                <p className="text-xs uppercase tracking-wide text-text-secondary">Account</p>
                <h1 className="text-2xl font-bold">{session.name}</h1>
                <span className="mt-1 inline-block rounded-pill bg-primary-light px-3 py-0.5 text-xs font-medium text-primary-dark">
                  {roleLabel}
                </span>
              </div>
            </div>
            <form action={handleLogout}>
              <button
                type="submit"
                className="rounded-pill border border-error/30 px-4 py-2 text-sm font-medium text-error transition hover:bg-error/10"
              >
                Sign out
              </button>
            </form>
          </div>

          <ProfileEditor
            user={{
              id: session.id,
              email: session.email,
              name: session.name,
              role: session.role,
              createdAt: "",
            }}
          />

          <PreferencesPanel
            prefs={{
              wardrobeStrategy: prefs.wardrobe_strategy,
              onboardingCompleted: prefs.onboarding_completed,
              personalizationConsent: prefs.personalization_consent,
              city: prefs.city,
              cohort: prefs.cohort,
            }}
          />
        </div>
      </main>
    </>
  );
}
