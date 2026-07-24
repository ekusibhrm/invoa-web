import type { Invoice } from "@/lib/types";

export function StatusBadge({ invoice }: { invoice: Pick<Invoice, "status_label" | "status_color"> }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${invoice.status_color}`}
    >
      {invoice.status_label}
    </span>
  );
}
