import type { Metadata } from "next";
import { AdminListings } from "@/components/organisms/admin-listings";

export const metadata: Metadata = { title: "Admin · Listings" };

export default function AdminListingsPage() {
  return <AdminListings />;
}
