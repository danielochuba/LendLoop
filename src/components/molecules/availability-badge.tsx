import { Badge } from "@/components/atoms/badge";
import { formatDateRange } from "@/lib/dates";

type DateRange = { startDate: string; endDate: string };

type Props = {
  status: "available" | "on_loan";
  booked: DateRange[];
};

/** Available / On loan, plus upcoming booked dates (dates only). */
export function AvailabilityBadge({ status, booked }: Props) {
  return (
    <>
      {status === "available" ? (
        <Badge variant="success">Available</Badge>
      ) : (
        <Badge variant="warning">On loan</Badge>
      )}
      {booked.length > 0 && (
        <span className="w-full text-muted-foreground">
          Booked:{" "}
          {booked
            .map((b) => formatDateRange(b.startDate, b.endDate))
            .join(", ")}
        </span>
      )}
    </>
  );
}
