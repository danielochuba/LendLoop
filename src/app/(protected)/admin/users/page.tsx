import type { Metadata } from "next";
import { AdminUsers } from "@/components/organisms/admin-users";

export const metadata: Metadata = { title: "Admin · Users" };

export default function AdminUsersPage() {
  return <AdminUsers />;
}
