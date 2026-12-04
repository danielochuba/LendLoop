import {
  LOAN_STATUSES,
  LOAN_STATUS_LABELS,
  type LoanStatus,
} from "@convex/shared/loans";
import { Label } from "@/components/atoms/label";
import { NativeSelect } from "@/components/atoms/native-select";

type Props = {
  value: LoanStatus | undefined;
  onChange: (value: LoanStatus | undefined) => void;
};

/** Filter by loan status; the empty option means all statuses. */
export function LoanStatusSelect({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-3">
      <Label htmlFor="loan-status-filter">Status</Label>
      <NativeSelect
        id="loan-status-filter"
        className="w-48"
        value={value ?? ""}
        onChange={(e) =>
          onChange((e.target.value || undefined) as LoanStatus | undefined)
        }
      >
        <option value="">All statuses</option>
        {LOAN_STATUSES.map((status) => (
          <option key={status} value={status}>
            {LOAN_STATUS_LABELS[status]}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}
