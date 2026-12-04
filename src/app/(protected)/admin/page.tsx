import { redirect } from "next/navigation";
import { ROUTES } from "@/config/routes";

export default function AdminPage() {
  redirect(ROUTES.ADMIN.LISTINGS);
}
