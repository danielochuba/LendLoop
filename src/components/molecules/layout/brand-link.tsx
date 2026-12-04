import Link from "next/link";
import { Logo } from "@/components/atoms/logo";
import { ROUTES } from "@/config/routes";

export function BrandLink() {
  return (
    <Link href={ROUTES.HOME} aria-label="LendLoop home" className="shrink-0">
      <Logo />
    </Link>
  );
}
