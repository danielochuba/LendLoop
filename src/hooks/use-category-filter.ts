import { isToolCategory, type ToolCategory } from "@convex/shared/tools";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

const PARAM = "category";

/** The filter lives in the URL (?category=…); render callers inside <Suspense>. */
export function useCategoryFilter() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const raw = params.get(PARAM);
  const category = isToolCategory(raw) ? raw : undefined;

  const setCategory = useCallback(
    (next?: ToolCategory) => {
      const query = new URLSearchParams(params);
      if (next) query.set(PARAM, next);
      else query.delete(PARAM);
      const search = query.toString();
      router.replace(search ? `${pathname}?${search}` : pathname, {
        scroll: false,
      });
    },
    [params, pathname, router],
  );

  return { category, setCategory };
}
