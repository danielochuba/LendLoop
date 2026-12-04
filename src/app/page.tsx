import { Container } from "@/components/atoms/container";
import { PageHeader } from "@/components/molecules/layout/page-header";
import { AuthCta } from "@/components/organisms/auth/auth-cta";
import { PublicToolGrid } from "@/components/organisms/tools/public-tool-grid";
import { PublicLayout } from "@/components/templates/public-layout";
import { SITE } from "@/config/site";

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
      <section className="py-16">
        <Container>
          <PageHeader
            title="Available in your neighbourhood"
            description="Sign in to see who's lending, check availability and ask to borrow."
          />
          <PublicToolGrid />
        </Container>
      </section>
    </PublicLayout>
  );
}
