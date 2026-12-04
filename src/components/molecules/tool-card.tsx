import {
  CATEGORY_LABELS,
  CONDITION_LABELS,
  type ToolCategory,
  type ToolCondition,
} from "@convex/shared/tools";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/atoms/card";
import { TrustedBadge } from "./trusted-badge";

type ToolCardProps = {
  name: string;
  category: ToolCategory;
  condition?: ToolCondition;
  description?: string;
  owner?: { name: string; isTrustedLender: boolean };
  /** Small status badges (e.g. "Your listing"). */
  badges?: React.ReactNode;
  /** Buttons rendered in the card footer. */
  actions?: React.ReactNode;
};

/** Presentational tool summary; callers decide which details to show. */
export function ToolCard(props: ToolCardProps) {
  const { name, category, condition, description, owner, badges, actions } =
    props;

  return (
    <Card className="h-full">
      <CardHeader>
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">
          {CATEGORY_LABELS[category]}
        </p>
        <CardTitle className="text-xl font-light">{name}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        {description && <p className="text-muted-foreground">{description}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 text-xs">
          {condition && (
            <span className="text-muted-foreground">
              Condition: {CONDITION_LABELS[condition]}
            </span>
          )}
          {owner && (
            <span className="text-muted-foreground">
              · Lent by {owner.name}
            </span>
          )}
          {owner?.isTrustedLender && <TrustedBadge />}
          {badges}
        </div>
      </CardContent>
      {actions && <CardFooter className="gap-2">{actions}</CardFooter>}
    </Card>
  );
}
