import { redirect } from "next/navigation";
import { ROUTES } from "@/config/routes";

/** The admin area opens on its first tab. */
export default function AdminPage() {
  redirect(ROUTES.ADMIN.LISTINGS);
}
