import { SiteFooter } from "@/components/molecules/layout/site-footer";
import { SiteHeader } from "@/components/organisms/layout/site-header";

export function PublicLayout({ children }: React.PropsWithChildren) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </>
  );
}
