import { AdminShell } from "@/components/templates/admin-shell";

// Admin role: checked in src/proxy.ts and again in every Convex admin function.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <AdminShell>{children}</AdminShell>;
}
