import { Skeleton } from "@/components/atoms/skeleton";

export function ToolGrid({ children }: React.PropsWithChildren) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>
  );
}

export function ToolGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ToolGrid>
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <Skeleton className="h-44 w-full" />
        </li>
      ))}
    </ToolGrid>
  );
}
