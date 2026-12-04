import { AppShell } from "@/components/templates/app-shell";

// Every route in this group requires sign-in (enforced in src/proxy.ts).
export default function ProtectedLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
