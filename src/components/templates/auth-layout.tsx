import { Container } from "@/components/atoms/container";
import { BrandLink } from "@/components/molecules/brand-link";
import { SITE } from "@/config/site";

/** Navy split layout for sign-in and sign-up, echoing the public hero. */
export function AuthLayout({ children }: React.PropsWithChildren) {
  return (
    <div className="flex flex-1 flex-col bg-inverse text-inverse-foreground">
      <Container className="flex h-16 items-center">
        <BrandLink />
      </Container>
      <Container className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-2">
        <div className="hidden space-y-4 lg:block">
          <h1 className="text-5xl leading-tight">{SITE.tagline}</h1>
          <p className="max-w-md text-lg opacity-90">{SITE.description}</p>
        </div>
        <main className="flex justify-center lg:justify-end">{children}</main>
      </Container>
    </div>
  );
}
