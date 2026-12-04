import {
  CATEGORY_LABELS,
  CONDITION_LABELS,
  TOOL_CATEGORIES,
  TOOL_CONDITIONS,
  TOOL_LIMITS,
  type ToolCategory,
  type ToolCondition,
} from "@convex/shared/tools";
import { Input } from "@/components/atoms/input";
import { NativeSelect } from "@/components/atoms/native-select";
import { Textarea } from "@/components/atoms/textarea";
import { FormField } from "./form-field";

export type ToolFormValues = {
  name: string;
  category: ToolCategory;
  condition: ToolCondition;
  description: string;
};

export const EMPTY_TOOL: ToolFormValues = {
  name: "",
  category: "power_tools",
  condition: "good",
  description: "",
};

type Props = {
  values: ToolFormValues;
  onChange: (values: ToolFormValues) => void;
};

/** Controlled inputs for a listing. Limits mirror the server's rules. */
export function ToolFormFields({ values, onChange }: Props) {
  const set = <K extends keyof ToolFormValues>(
    key: K,
    value: ToolFormValues[K],
  ) => onChange({ ...values, [key]: value });

  return (
    <div className="grid gap-4">
      <FormField id="tool-name" label="Name">
        <Input
          id="tool-name"
          required
          maxLength={TOOL_LIMITS.NAME_MAX}
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="tool-category" label="Category">
          <NativeSelect
            id="tool-category"
            value={values.category}
            onChange={(e) => set("category", e.target.value as ToolCategory)}
          >
            {TOOL_CATEGORIES.map((key) => (
              <option key={key} value={key}>
                {CATEGORY_LABELS[key]}
              </option>
            ))}
          </NativeSelect>
        </FormField>
        <FormField id="tool-condition" label="Condition">
          <NativeSelect
            id="tool-condition"
            value={values.condition}
            onChange={(e) => set("condition", e.target.value as ToolCondition)}
          >
            {TOOL_CONDITIONS.map((key) => (
              <option key={key} value={key}>
                {CONDITION_LABELS[key]}
              </option>
            ))}
          </NativeSelect>
        </FormField>
      </div>
      <FormField
        id="tool-description"
        label="Short description"
        hint={`${values.description.length}/${TOOL_LIMITS.DESCRIPTION_MAX} characters`}
      >
        <Textarea
          id="tool-description"
          required
          rows={3}
          maxLength={TOOL_LIMITS.DESCRIPTION_MAX}
          aria-describedby="tool-description-hint"
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </FormField>
    </div>
  );
}
