import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { pool } from "@/db";
import { loadSignals, buildWardrobe } from "@/lib/recs/engine";
import { cohortLabel } from "@/lib/recs/cohorts";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

export const metadata: Metadata = {
  title: "Your Wardrobe",
  description: "Your capsule wardrobe, built by Standard Unite.",
};

const STRATEGY_LABEL: Record<string, string> = {
  best_sellers: "Best Sellers",
  recommended: "Recommended for me",
  mix: "Mix both",
};

export default async function WardrobePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const signals = await loadSignals(session.id);
  const build = await buildWardrobe(signals);

  // Update strategy in cohort_assignments if saved globally.
  const { rows } = await pool.query(
    "SELECT wardrobe_strategy FROM user_profiles WHERE user_id = $1",
    [session.id],
  );
  const savedStrategy = rows[0]?.wardrobe_strategy ?? "mix";
  if (savedStrategy !== build.strategy) {
    await pool.query(
      `INSERT INTO cohort_assignments (user_id, cohort, strategy, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_id) DO UPDATE SET strategy = EXCLUDED.strategy, updated_at = NOW()`,
      [session.id, signals.cohort, savedStrategy],
    );
  }

  const totalItems = build.groups.reduce((s, g) => s + g.items.length, 0);
  const gaps = build.groups.flatMap((g) => g.gaps);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Logo variant="icon" width={40} height={40} className="rounded-xl" />
            <div>
              <h1 className="text-2xl font-bold">Your Wardrobe</h1>
              <p className="text-sm text-text-secondary">
                Built by <strong className="text-text">Standard Unite</strong> · {build.cohortLabel} cohort ·{" "}
                <strong className="text-primary-dark">{STRATEGY_LABEL[build.strategy]}</strong>
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="rounded-pill bg-primary-light px-4 py-1.5 text-sm font-medium text-primary-dark">
              {totalItems} pieces
            </span>
            <Link href="/onboarding" className="rounded-pill border border-border px-4 py-1.5 text-sm text-text-secondary hover:bg-primary-light/40">
              Edit strategy
            </Link>
          </div>
        </div>

        {/* Gaps banner */}
        {gaps.length > 0 && (
          <section className="mt-6 rounded-card border-2 border-dashed border-warning bg-warning/10 p-4" role="alert">
            <h2 className="text-sm font-semibold text-text">Your wardrobe needs a little help</h2>
            <ul className="mt-1 space-y-1">
              {gaps.map((g, i) => (
                <li key={i} className="text-sm text-text-secondary">• {g}</li>
              ))}
            </ul>
            <Link href="/assistant" className="mt-2 inline-block text-sm font-medium text-primary-dark hover:underline">
              Ask Standard Unite to fill these gaps →
            </Link>
          </section>
        )}

        {/* Groups */}
        <div className="mt-8 space-y-8">
          {build.groups.map((group, gi) => (
            <section key={gi} className="toke-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold">{group.occasion}</h2>
                <div className="flex -space-x-2">
                  {group.items.slice(0, 3).map((it, i) =>
                    it.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={it.imageUrl} alt={it.name} className="h-9 w-9 rounded-full border-2 border-background object-cover" />
                    ) : null,
                  )}
                </div>
              </div>

              {group.items.length === 0 ? (
                <EmptyState occasion={group.occasion} />
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {group.items.map((it, i) => (
                    <article key={i} className="rounded-card border border-border p-3">
                      <div className="aspect-square w-full overflow-hidden rounded-card bg-primary-light">
                        {it.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={it.imageUrl} alt={it.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="grid h-full w-full place-items-center text-3xl">🧥</div>
                        )}
                      </div>
                      <p className="mt-2 line-clamp-1 text-sm font-medium text-text">{it.name}</p>
                      <p className="text-xs text-text-secondary">{it.brand} · ₹{it.price}</p>
                      {it.reason && (
                        <span className="chip-reason mt-2 inline-block px-2 py-0.5 text-[11px]">{it.reason}</span>
                      )}
                      <Link href={`/product/${it.slug}`} className="mt-2 block text-xs font-medium text-primary-dark hover:underline">
                        View
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </main>
    </>
  );
}

function EmptyState({ occasion }: { occasion: string }) {
  return (
    <div className="rounded-card bg-primary-light/40 p-4 text-center text-sm text-text-secondary">
      Nothing here yet for {occasion}.{" "}
      <Link href="/search" className="font-medium text-primary-dark hover:underline">Start browsing</Link>
    </div>
  );
}
