import Link from "next/link";
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getAdminStats, getRecentOrders } from "@/lib/admin";
import { formatPrice, formatDate } from "@/lib/format";
import { statusVariant } from "@/lib/order-status";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  const [stats, recent] = await Promise.all([
    getAdminStats(),
    getRecentOrders(6),
  ]);

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={DollarSign}
          label="Revenue"
          value={formatPrice(stats.revenue)}
          hint="Excludes cancelled"
        />
        <StatCard
          icon={ShoppingCart}
          label="Orders"
          value={String(stats.orderCount)}
          hint={`${stats.pendingCount} pending`}
        />
        <StatCard
          icon={Package}
          label="Products"
          value={String(stats.productCount)}
          hint={`${stats.activeProductCount} active`}
        />
        <StatCard
          icon={Users}
          label="Customers"
          value={String(stats.customerCount)}
        />
      </div>

      {stats.lowStockCount > 0 && (
        <Link
          href="/admin/products"
          className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-4 text-sm transition-colors hover:bg-muted"
        >
          <AlertTriangle className="size-5 text-muted-foreground" />
          <span>
            <span className="font-medium">{stats.lowStockCount}</span> product
            {stats.lowStockCount === 1 ? "" : "s"} low on stock (≤ 5 left).
          </span>
          <ArrowRight className="ml-auto size-4 text-muted-foreground" />
        </Link>
      )}

      {/* Recent orders */}
      <section className="rounded-xl border border-border">
        <div className="flex items-center justify-between p-4">
          <h2 className="text-base font-semibold">Recent orders</h2>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/orders">
              All orders <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        <Separator />
        {recent.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            No orders yet.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {recent.map((order) => {
              const count = order.items.reduce((n, i) => n + i.quantity, 0);
              return (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.reference}`}
                  className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {order.reference}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.customerName} · {count} item
                      {count === 1 ? "" : "s"} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <Badge variant={statusVariant(order.status)}>
                    {order.status}
                  </Badge>
                  <span className="w-20 text-right text-sm font-semibold tabular-nums">
                    {formatPrice(order.total)}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-border p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{label}</p>
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
