import { Container } from "@/components/atoms/container";
import { AuthCta } from "@/components/organisms/auth-cta";
import { PublicLayout } from "@/components/templates/public-layout";
import { SITE } from "@/config/site";

// The public tool catalogue is added in the tool-listings phase.
export default function HomePage() {
  return (
    <PublicLayout>
      <section className="bg-inverse text-inverse-foreground">
        <Container className="flex flex-col gap-6 py-24">
          <h1 className="max-w-3xl text-5xl leading-tight sm:text-6xl">
            {SITE.tagline}
          </h1>
          <p className="max-w-xl text-lg opacity-90">{SITE.description}</p>
          <div>
            <AuthCta />
          </div>
        </Container>
      </section>
    </PublicLayout>
  );
}
