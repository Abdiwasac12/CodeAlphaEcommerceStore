// Order status helpers. Client-safe (no server imports).
export type BadgeVariant = "default" | "secondary" | "outline" | "destructive";

export function statusVariant(status: string): BadgeVariant {
  switch (status) {
    case "DELIVERED":
      return "default";
    case "CANCELLED":
      return "destructive";
    case "PENDING":
      return "outline";
    default:
      return "secondary";
  }
}

// The customer-facing fulfilment journey (CANCELLED is a separate terminal
// state handled explicitly, not part of the linear progress).
export const ORDER_STEPS = [
  {
    status: "PENDING",
    label: "Order placed",
    description: "We've received your order.",
  },
  {
    status: "CONFIRMED",
    label: "Confirmed",
    description: "Your order is confirmed and being prepared.",
  },
  {
    status: "SHIPPED",
    label: "Shipped",
    description: "Your order is on its way.",
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    description: "Your order has been delivered. Enjoy!",
  },
] as const;

export type OrderStep = (typeof ORDER_STEPS)[number];

/** Index of a status within the journey, or -1 (e.g. CANCELLED / unknown). */
export function statusStepIndex(status: string): number {
  return ORDER_STEPS.findIndex((s) => s.status === status);
}

export function isCancelled(status: string): boolean {
  return status === "CANCELLED";
}

/** Human-friendly label for any status (including CANCELLED). */
export function statusLabel(status: string): string {
  const step = ORDER_STEPS.find((s) => s.status === status);
  if (step) return step.label;
  if (status === "CANCELLED") return "Cancelled";
  return status.charAt(0) + status.slice(1).toLowerCase();
}
