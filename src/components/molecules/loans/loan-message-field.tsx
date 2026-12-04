import { LOAN_LIMITS } from "@convex/shared/loans";
import { Textarea } from "@/components/atoms/textarea";
import { FormField } from "@/components/molecules/common/form-field";

type Props = { value: string; onChange: (value: string) => void };

export function LoanMessageField({ value, onChange }: Props) {
  return (
    <FormField
      id="loan-message"
      label="Message to the owner (optional)"
      hint={`${value.length}/${LOAN_LIMITS.MESSAGE_MAX} characters`}
    >
      <Textarea
        id="loan-message"
        rows={3}
        maxLength={LOAN_LIMITS.MESSAGE_MAX}
        aria-describedby="loan-message-hint"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </FormField>
  );
}
