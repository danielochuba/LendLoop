import { addDays } from "@convex/shared/dates";
import { LOAN_LIMITS } from "@convex/shared/loans";
import { Input } from "@/components/atoms/input";
import { FormField } from "./form-field";

export type DateRangeValues = { startDate: string; endDate: string };

type Props = {
  values: DateRangeValues;
  onChange: (values: DateRangeValues) => void;
  /** The user's local date; the earliest selectable start. */
  today: string;
};

/**
 * Native date inputs bounded by the server's loan rules, so the browser
 * prevents most invalid ranges before the request is sent.
 */
export function DateRangeFields({ values, onChange, today }: Props) {
  const { startDate, endDate } = values;
  const latestStart = addDays(today, LOAN_LIMITS.MAX_DAYS_AHEAD);
  const latestEnd = startDate
    ? addDays(startDate, LOAN_LIMITS.MAX_DAYS - 1)
    : undefined;

  const setStart = (value: string) =>
    onChange({
      startDate: value,
      endDate: endDate && value && endDate < value ? value : endDate,
    });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField id="loan-start" label="From">
        <Input
          id="loan-start"
          type="date"
          required
          min={today}
          max={latestStart}
          value={startDate}
          onChange={(e) => setStart(e.target.value)}
        />
      </FormField>
      <FormField
        id="loan-end"
        label="Until"
        hint={`Up to ${LOAN_LIMITS.MAX_DAYS} days`}
      >
        <Input
          id="loan-end"
          type="date"
          required
          min={startDate || today}
          max={latestEnd}
          aria-describedby="loan-end-hint"
          value={endDate}
          onChange={(e) => onChange({ startDate, endDate: e.target.value })}
        />
      </FormField>
    </div>
  );
}
