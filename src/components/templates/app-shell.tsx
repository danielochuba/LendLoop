import { Container } from "@/components/atoms/container";
import { SiteFooter } from "@/components/molecules/layout/site-footer";
import { SiteHeader } from "@/components/organisms/layout/site-header";

export function AppShell({ children }: React.PropsWithChildren) {
  return (
    <>
      <SiteHeader showNav />
      <main className="flex flex-1 flex-col py-10">
        <Container>{children}</Container>
      </main>
      <SiteFooter />
    </>
  );
}
