import { Check, Package, ClipboardCheck, Truck, Home, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ORDER_STEPS,
  statusStepIndex,
  isCancelled,
} from "@/lib/order-status";

const STEP_ICONS = [Package, ClipboardCheck, Truck, Home] as const;

export function OrderStatusTimeline({ status }: { status: string }) {
  if (isCancelled(status)) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
        <XCircle className="size-5 shrink-0 text-destructive" />
        <div>
          <p className="text-sm font-medium text-destructive">Order cancelled</p>
          <p className="text-xs text-muted-foreground">
            This order was cancelled. Contact us on WhatsApp if you need help.
          </p>
        </div>
      </div>
    );
  }

  const current = statusStepIndex(status);
  const activeIndex = current < 0 ? 0 : current;

  return (
    <div className="rounded-xl border border-border p-5">
      <p className="mb-5 text-sm font-semibold">Order status</p>

      {/* Desktop: horizontal stepper */}
      <ol className="hidden sm:flex">
        {ORDER_STEPS.map((step, i) => {
          const Icon = STEP_ICONS[i];
          const done = i < activeIndex;
          const active = i === activeIndex;
          const isLast = i === ORDER_STEPS.length - 1;
          return (
            <li key={step.status} className="flex flex-1 flex-col">
              <div className="flex items-center">
                <Circle done={done} active={active}>
                  {done ? (
                    <Check className="size-4" />
                  ) : (
                    <Icon className="size-4" />
                  )}
                </Circle>
                {!isLast && (
                  <span
                    className={cn(
                      "mx-1 h-0.5 flex-1 rounded-full",
                      i < activeIndex ? "bg-primary" : "bg-border"
                    )}
                  />
                )}
              </div>
              <div className="mt-2 pr-3">
                <p
                  className={cn(
                    "text-sm font-medium",
                    done || active ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </p>
                {active && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {step.description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Mobile: vertical timeline */}
      <ol className="space-y-0 sm:hidden">
        {ORDER_STEPS.map((step, i) => {
          const Icon = STEP_ICONS[i];
          const done = i < activeIndex;
          const active = i === activeIndex;
          const isLast = i === ORDER_STEPS.length - 1;
          return (
            <li key={step.status} className="flex gap-3">
              <div className="flex flex-col items-center">
                <Circle done={done} active={active}>
                  {done ? (
                    <Check className="size-4" />
                  ) : (
                    <Icon className="size-4" />
                  )}
                </Circle>
                {!isLast && (
                  <span
                    className={cn(
                      "my-1 w-0.5 flex-1 rounded-full",
                      i < activeIndex ? "bg-primary" : "bg-border"
                    )}
                  />
                )}
              </div>
              <div className={cn("pb-5", isLast && "pb-0")}>
                <p
                  className={cn(
                    "text-sm font-medium",
                    done || active ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </p>
                <p
                  className={cn(
                    "mt-0.5 text-xs",
                    active ? "text-muted-foreground" : "text-muted-foreground/70"
                  )}
                >
                  {step.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Circle({
  done,
  active,
  children,
}: {
  done: boolean;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors",
        done && "border-primary bg-primary text-primary-foreground",
        active &&
          "border-primary bg-primary text-primary-foreground ring-4 ring-primary/15",
        !done && !active && "border-border bg-background text-muted-foreground"
      )}
    >
      {children}
    </span>
  );
}
