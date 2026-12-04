import { Container } from "@/components/atoms/container";
import { SiteFooter } from "@/components/molecules/site-footer";
import { SiteHeader } from "@/components/organisms/site-header";

/** Layout for every signed-in page: header with navigation, padded content. */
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
