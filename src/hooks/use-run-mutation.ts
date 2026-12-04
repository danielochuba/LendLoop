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

/** Runs a mutation with a pending flag and success / friendly error toasts. */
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
