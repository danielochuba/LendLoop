import type { Metadata } from "next";
import { AutomationHealth } from "@/components/organisms/automation/automation-health";

export const metadata: Metadata = { title: "Admin · Automation" };

export default function AdminAutomationPage() {
  return <AutomationHealth />;
}
