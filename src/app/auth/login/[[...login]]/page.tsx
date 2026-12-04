import type { Metadata } from "next";
import { AuthPanel } from "@/components/organisms/auth/auth-panel";
import { AuthLayout } from "@/components/templates/auth-layout";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthLayout>
      <AuthPanel mode="login" />
    </AuthLayout>
  );
}
