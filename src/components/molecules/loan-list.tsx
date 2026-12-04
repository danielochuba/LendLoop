import { Skeleton } from "@/components/atoms/skeleton";

/** Vertical list shared by the request dashboards. */
export function LoanList({ children }: React.PropsWithChildren) {
  return <ul className="grid gap-4">{children}</ul>;
}

/** Loading placeholder with the same shape as a populated list. */
export function LoanListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <LoanList>
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <Skeleton className="h-32 w-full" />
        </li>
      ))}
    </LoanList>
  );
}
