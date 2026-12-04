import { SITE } from "@/config/site";

// Placeholder landing page: replaced by the public catalogue in the tool-listings phase.
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="bg-inverse text-inverse-foreground">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-24">
          <p className="text-sm font-semibold tracking-wide">{SITE.name}</p>
          <h1 className="max-w-2xl text-5xl leading-tight sm:text-6xl">
            {SITE.tagline}
          </h1>
          <p className="max-w-xl text-lg opacity-90">{SITE.description}</p>
        </div>
      </section>
      <section className="bg-accent text-accent-foreground">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <h2 className="text-3xl">Coming soon to your neighbourhood</h2>
        </div>
      </section>
    </main>
  );
}
