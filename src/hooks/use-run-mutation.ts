import { useMutation } from "convex/react";
import type {
  FunctionArgs,
  FunctionReference,
  FunctionReturnType,
  OptionalRestArgs,
} from "convex/server";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { toUserMessage } from "@/lib/errors";

type Outcome<T> = { ok: true; result: T } | { ok: false };

/**
 * Runs a Convex mutation with consistent UX: a pending flag, a success
 * toast, and a friendly error toast. The server stays the source of truth
 * for permissions; this only reports what it decided.
 */
export function useRunMutation<M extends FunctionReference<"mutation">>(
  mutation: M,
) {
  const mutate = useMutation(mutation);
  const [pending, setPending] = useState(false);

  const run = useCallback(
    async (
      args: FunctionArgs<M>,
      successMessage?: string | ((result: FunctionReturnType<M>) => string),
    ): Promise<Outcome<FunctionReturnType<M>>> => {
      setPending(true);
      try {
        const result = await mutate(...([args] as OptionalRestArgs<M>));
        if (successMessage) {
          toast.success(
            typeof successMessage === "function"
              ? successMessage(result)
              : successMessage,
          );
        }
        return { ok: true, result };
      } catch (error) {
        toast.error(toUserMessage(error));
        return { ok: false };
      } finally {
        setPending(false);
      }
    },
    [mutate],
  );

  return { run, pending };
}
