"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ClipboardCheck,
  Truck,
  PackageCheck,
  XCircle,
  ChevronDown,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { OrderStatusTimeline } from "@/components/order/order-status-timeline";
import { ORDER_STATUSES } from "@/lib/validations";
import { statusVariant, statusLabel } from "@/lib/order-status";
import { updateOrderStatus } from "@/app/actions/admin";

type Status = (typeof ORDER_STATUSES)[number];

// The next stage in the fulfilment journey + the label for the CTA.
const NEXT_STEP: Partial<Record<string, { status: Status; label: string; Icon: typeof Truck }>> = {
  PENDING: { status: "CONFIRMED", label: "Confirm order", Icon: ClipboardCheck },
  CONFIRMED: { status: "SHIPPED", label: "Mark as shipped", Icon: Truck },
  SHIPPED: { status: "DELIVERED", label: "Mark as delivered", Icon: PackageCheck },
};

export function AdminOrderStatus({
  reference,
  status,
}: {
  reference: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [target, setTarget] = useState<string | null>(null);

  function setStatus(next: Status) {
    setTarget(next);
    startTransition(async () => {
      const res = await updateOrderStatus({ reference, status: next });
      if (res.ok) {
        toast.success(`Order marked ${statusLabel(next).toLowerCase()}.`);
        router.refresh();
      } else {
        toast.error(res.error);
      }
      setTarget(null);
    });
  }

  const next = NEXT_STEP[status];
  const isDone = status === "DELIVERED";
  const isCancelled = status === "CANCELLED";

  return (
    <div className="rounded-xl border border-border p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Fulfilment</h2>
        <Badge variant={statusVariant(status)}>{status}</Badge>
      </div>

      <OrderStatusTimeline status={status} />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {/* Primary one-click advance */}
        {next && (
          <Button
            onClick={() => setStatus(next.status)}
            disabled={pending}
            size="lg"
          >
            {pending && target === next.status ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <next.Icon className="size-4" />
            )}
            {next.label}
          </Button>
        )}

        {isDone && (
          <p className="flex items-center gap-2 text-sm font-medium text-foreground">
            <PackageCheck className="size-4" /> Order completed & delivered.
          </p>
        )}

        {/* Reopen a cancelled order */}
        {isCancelled && (
          <Button
            variant="outline"
            onClick={() => setStatus("PENDING")}
            disabled={pending}
          >
            {pending && target === "PENDING" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RotateCcw className="size-4" />
            )}
            Reopen order
          </Button>
        )}

        {/* Manual override to any status */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" disabled={pending}>
              Set status <ChevronDown className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuLabel>Change status to</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {ORDER_STATUSES.filter((s) => s !== "CANCELLED").map((s) => (
              <DropdownMenuItem
                key={s}
                disabled={s === status}
                onSelect={() => setStatus(s)}
              >
                {statusLabel(s)}
                {s === status && (
                  <span className="ml-auto text-xs text-muted-foreground">
                    current
                  </span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Cancel */}
        {!isCancelled && !isDone && (
          <Button
            variant="destructive"
            onClick={() => setStatus("CANCELLED")}
            disabled={pending}
          >
            {pending && target === "CANCELLED" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <XCircle className="size-4" />
            )}
            Cancel order
          </Button>
        )}
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        The customer sees this progress update on their order page instantly.
      </p>
    </div>
  );
}
