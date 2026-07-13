"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { ORDER_STATUSES } from "@/lib/validations";

const OPTIONS = ["ALL", ...ORDER_STATUSES] as const;

export function OrderStatusFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get("status") ?? "ALL";

  function select(value: string) {
    const params = new URLSearchParams(searchParams);
    if (value === "ALL") params.delete("status");
    else params.set("status", value);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {OPTIONS.map((opt) => (
        <button
          key={opt}
          onClick={() => select(opt)}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
            active === opt
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {opt === "ALL" ? "All" : opt.charAt(0) + opt.slice(1).toLowerCase()}
        </button>
      ))}
    </div>
  );
}
