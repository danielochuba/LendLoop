import { Container } from "@/components/atoms/container";
import { SITE } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="border-t bg-background">
      <Container className="flex h-16 items-center justify-between text-sm text-muted-foreground">
        <span>{SITE.name}</span>
        <span>{SITE.tagline}</span>
      </Container>
    </footer>
  );
}
