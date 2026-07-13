import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Package,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ProfileForm } from "@/components/account/profile-form";
import { PasswordForm } from "@/components/account/password-form";
import { requireUser } from "@/lib/dal";
import { getUserOrders } from "@/lib/orders";
import { logout } from "@/app/actions/auth";
import { formatDate, formatPrice } from "@/lib/format";
import { statusVariant } from "@/lib/order-status";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requireUser();
  const orders = await getUserOrders(user.id);
  const recentOrders = orders.slice(0, 3);
  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-full bg-muted text-lg font-semibold uppercase">
            {user.name.slice(0, 1)}
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {user.name}
            </h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <form action={logout}>
          <Button type="submit" variant="outline" size="sm">
            <LogOut className="size-4" /> Sign out
          </Button>
        </form>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        <Stat label="Orders" value={String(orders.length)} />
        <Stat label="Total spent" value={formatPrice(totalSpent)} />
        <Stat label="Member since" value={formatDate(user.createdAt).split(",")[0]} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left: editable settings */}
        <div className="space-y-6">
          <section className="rounded-xl border border-border p-6">
            <div className="mb-5 flex items-center gap-2">
              <UserIcon className="size-5" />
              <h2 className="text-base font-semibold">Profile details</h2>
            </div>
            <ProfileForm
              defaultValues={{
                name: user.name,
                email: user.email,
                phone: user.phone ?? "",
              }}
            />
          </section>

          <section className="rounded-xl border border-border p-6">
            <div className="mb-5 flex items-center gap-2">
              <ShieldCheck className="size-5" />
              <h2 className="text-base font-semibold">Security</h2>
            </div>
            <PasswordForm />
          </section>
        </div>

        {/* Right: orders */}
        <aside className="h-fit rounded-xl border border-border p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="size-5" />
              <h2 className="text-base font-semibold">Recent orders</h2>
            </div>
            <span className="text-sm text-muted-foreground">
              {orders.length} total
            </span>
          </div>
          <Separator className="my-4" />

          {recentOrders.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-muted-foreground">No orders yet.</p>
              <Button asChild variant="outline" className="mt-3">
                <Link href="/products">Start shopping</Link>
              </Button>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {recentOrders.map((order) => {
                  const count = order.items.reduce((n, i) => n + i.quantity, 0);
                  return (
                    <li key={order.id}>
                      <Link
                        href={`/order/${order.reference}`}
                        className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted"
                      >
                        <div className="relative size-11 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                          {order.items[0] && (
                            <Image
                              src={order.items[0].image}
                              alt={order.items[0].name}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {order.reference}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(order.createdAt).split(",")[0]} · {count}{" "}
                            item{count === 1 ? "" : "s"}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge variant={statusVariant(order.status)}>
                            {order.status}
                          </Badge>
                          <span className="text-sm font-semibold tabular-nums">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Button asChild variant="outline" className="mt-4 w-full">
                <Link href="/account/orders">
                  View all orders <ArrowRight className="size-4" />
                </Link>
              </Button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
    </div>
  );
}
