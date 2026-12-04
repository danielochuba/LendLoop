import { describe, expect, it } from "vitest";
import { describeActivity, type LoanActivityItem } from "./activity";
import { formatRelative } from "./relative-time";

const NOW = Date.UTC(2026, 11, 4, 12, 0);
const MINUTE = 60_000;

const notification = (
  status: LoanActivityItem["status"],
  loanStatus: LoanActivityItem["loanStatus"] = "pending",
): LoanActivityItem => ({
  kind: "request_notification",
  status,
  loanStatus,
  updatedAt: NOW - 3 * MINUTE,
});

describe("formatRelative", () => {
  it("rounds down to the largest whole unit", () => {
    expect(formatRelative(NOW - 20_000, NOW)).toBe("just now");
    expect(formatRelative(NOW + 5_000, NOW)).toBe("just now");
    expect(formatRelative(NOW - 3 * MINUTE, NOW)).toBe("3 minutes ago");
    expect(formatRelative(NOW - 90 * MINUTE, NOW)).toBe("1 hour ago");
    expect(formatRelative(NOW - 26 * 60 * MINUTE, NOW)).toBe("yesterday");
  });
});

describe("describeActivity", () => {
  it("names the recipient from the viewer's side", () => {
    expect(describeActivity(notification("sent"), "borrower", NOW)).toEqual({
      text: "Owner notified of the request · 3 minutes ago",
      tone: "done",
    });
    expect(describeActivity(notification("sent"), "owner", NOW).text).toBe(
      "You were notified of the request · 3 minutes ago",
    );
    expect(
      describeActivity(notification("sent", "approved"), "owner", NOW).text,
    ).toBe("Borrower notified of the approval · 3 minutes ago");
  });

  it("shows in-flight and failed notifications", () => {
    expect(
      describeActivity(notification("delivered"), "borrower", NOW),
    ).toEqual({ text: "Notifying the owner of the request…", tone: "pending" });
    expect(describeActivity(notification("failed"), "owner", NOW)).toEqual({
      text: "Couldn't notify you of the request",
      tone: "problem",
    });
  });

  it("describes overdue reminders", () => {
    const reminder: LoanActivityItem = {
      kind: "overdue_reminder",
      status: "sent",
      updatedAt: NOW - 2 * 24 * 60 * MINUTE,
    };
    expect(describeActivity(reminder, "borrower", NOW).text).toBe(
      "Overdue reminder sent to you · 2 days ago",
    );
    expect(describeActivity(reminder, "owner", NOW).text).toBe(
      "Overdue reminder sent to the borrower · 2 days ago",
    );
  });
});
