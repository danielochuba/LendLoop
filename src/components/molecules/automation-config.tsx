import { Badge } from "@/components/atoms/badge";
import { Card, CardContent } from "@/components/atoms/card";

type Props = { notifyConfigured: boolean; inboundConfigured: boolean };

const CHECKS = [
  {
    key: "notifyConfigured",
    label: "Convex → n8n notifications",
    missing: "Set N8N_NOTIFY_WEBHOOK_URL and N8N_WEBHOOK_SECRET in Convex.",
  },
  {
    key: "inboundConfigured",
    label: "n8n → Convex write-backs",
    missing: "Set LENDLOOP_INBOUND_SECRET in Convex.",
  },
] as const;

/** Whether each signed direction has its secrets on this deployment. */
export function AutomationConfig(props: Props) {
  return (
    <Card>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        {CHECKS.map(({ key, label, missing }) => (
          <div key={key} className="grid gap-1">
            <p className="flex items-center gap-2 text-sm font-semibold">
              {label}
              {props[key] ? (
                <Badge variant="success">Configured</Badge>
              ) : (
                <Badge variant="destructive">Not configured</Badge>
              )}
            </p>
            {!props[key] && (
              <p className="text-xs text-muted-foreground">{missing}</p>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
