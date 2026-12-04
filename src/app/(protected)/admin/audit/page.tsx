import type { Metadata } from "next";
import { AdminAuditLog } from "@/components/organisms/admin/admin-audit-log";

export const metadata: Metadata = { title: "Admin · Audit log" };

export default function AdminAuditLogPage() {
  return <AdminAuditLog />;
}
