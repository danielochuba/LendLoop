import type { Metadata } from "next";
import { AuthPanel } from "@/components/organisms/auth/auth-panel";
import { AuthLayout } from "@/components/templates/auth-layout";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthLayout>
      <AuthPanel mode="register" />
    </AuthLayout>
  );
}
