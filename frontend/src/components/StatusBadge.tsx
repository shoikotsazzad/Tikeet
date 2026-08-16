import { Badge } from "@/components/ui/badge";

const STYLES: Record<string, string> = {
  verified:
    "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300",
  approved:
    "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300",
  checked_in:
    "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300",
  pending_payment:
    "bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300",
  pending:
    "bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300",
  pending_verification:
    "bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300",
  valid:
    "bg-blue-100 text-blue-800 hover:bg-blue-100 dark:bg-blue-900/40 dark:text-blue-300",
  rejected:
    "bg-red-100 text-red-800 hover:bg-red-100 dark:bg-red-900/40 dark:text-red-300",
  void: "bg-neutral-100 text-neutral-800 hover:bg-neutral-100 dark:bg-neutral-800 dark:text-neutral-300",
  duplicate:
    "bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300",
  invalid:
    "bg-red-100 text-red-800 hover:bg-red-100 dark:bg-red-900/40 dark:text-red-300",
  success:
    "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300",
  suspended:
    "bg-neutral-200 text-neutral-800 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300",
};

const LABELS: Record<string, string> = {
  verified: "Verified",
  approved: "Approved",
  checked_in: "Checked In",
  pending_payment: "Pending Payment",
  pending: "Pending Review",
  pending_verification: "Pending Verification",
  valid: "Valid",
  rejected: "Rejected",
  void: "Void",
  duplicate: "Duplicate",
  invalid: "Invalid",
  success: "Success",
  suspended: "Suspended",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge className={STYLES[status] ?? "bg-muted text-muted-foreground"}>
      {LABELS[status] ?? status}
    </Badge>
  );
}
