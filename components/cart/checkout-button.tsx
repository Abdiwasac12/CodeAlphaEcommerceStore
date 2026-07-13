"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

type MeResponse = { user: { name: string } | null };

/**
 * Checkout CTA that is aware of the auth state. Guests are sent to sign in
 * (and bounced right back to checkout); signed-in users go straight through.
 * While the auth state is still loading we default to the normal checkout
 * link — the proxy and the page guard still protect the route regardless.
 */
export function CheckoutButton({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  const { data } = useQuery<MeResponse>({
    queryKey: ["me"],
    queryFn: async () => (await fetch("/api/me")).json(),
    staleTime: 30_000,
  });

  const isGuest = data ? data.user === null : false;
  const href = isGuest ? "/login?redirect=/checkout" : "/checkout";

  return (
    <div className="space-y-2">
      <Button asChild size="lg" className={className} onClick={onNavigate}>
        <Link href={href}>
          {isGuest ? (
            <>
              <Lock className="size-4" /> Sign in to checkout
            </>
          ) : (
            <>
              Checkout <ArrowRight className="size-4" />
            </>
          )}
        </Link>
      </Button>
      {isGuest && (
        <p className="text-center text-xs text-muted-foreground">
          You&apos;ll come right back to complete your order.
        </p>
      )}
    </div>
  );
}
