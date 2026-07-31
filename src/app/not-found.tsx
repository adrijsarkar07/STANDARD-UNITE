import Link from "next/link";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-[60vh] place-items-center bg-background px-6 py-16 text-center">
        <section className="toke-card max-w-md p-10">
          <div className="mx-auto mb-4 w-fit">
            <Logo variant="mono-blue" width={120} height={40} />
          </div>
          <h1 className="text-3xl font-bold">Page not found</h1>
          <p className="mt-2 text-text-secondary">
            We couldn&apos;t find what you were looking for.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-pill bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
          >
            Back to Home
          </Link>
        </section>
      </main>
    </>
  );
}
