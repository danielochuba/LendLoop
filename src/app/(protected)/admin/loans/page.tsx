import type { Metadata } from "next";
import { AdminLoans } from "@/components/organisms/admin/admin-loans";

export const metadata: Metadata = { title: "Admin · Loans" };

export default function AdminLoansPage() {
  return <AdminLoans />;
}
