import { api } from "../_generated/api";
import { addDays } from "../shared/dates";
import { TODAY, withAliceTool } from "../tools/tools.fixtures";

/** A date range starting `offset` days from today, `days` days long. */
export function range(offset: number, days: number) {
  return {
    startDate: addDays(TODAY, offset),
    endDate: addDays(TODAY, offset + days - 1),
  };
}

/** Alice owns a drill; Bob has a pending request for it (tomorrow, 3 days). */
export async function withBobRequest() {
  const setup = await withAliceTool();
  const loanId = await setup.bob.mutation(api.loans.mutations.request, {
    toolId: setup.toolId,
    ...range(1, 3),
    message: "  For putting up shelves  ",
  });
  return { ...setup, loanId };
}
