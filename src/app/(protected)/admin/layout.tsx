import { AdminShell } from "@/components/templates/admin-shell";

// Reachable only with the `admin` role claim (src/proxy.ts); data access is
// separately enforced in Convex admin functions.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <AdminShell>{children}</AdminShell>;
}
