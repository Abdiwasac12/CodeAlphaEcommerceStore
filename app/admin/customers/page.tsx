import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CustomerRowActions } from "@/components/admin/customer-row-actions";
import { getAdminCustomers } from "@/lib/admin";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Customers" };

export default async function AdminCustomersPage() {
  const customers = await getAdminCustomers();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Customers</h2>
          <p className="text-sm text-muted-foreground">
            {customers.length} total
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/customers/new">
            <Plus className="size-4" /> Add customer
          </Link>
        </Button>
      </div>

      {customers.length === 0 ? (
        <div className="rounded-xl border border-border py-16 text-center">
          <p className="text-sm text-muted-foreground">No customers yet.</p>
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <div className="space-y-3 lg:hidden">
            {customers.map((c) => (
              <div key={c.id} className="rounded-xl border border-border p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {c.email}
                    </p>
                  </div>
                  <CustomerRowActions id={c.id} name={c.name} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
                  {c.role === "ADMIN" && <Badge variant="outline">Admin</Badge>}
                  <Badge variant="secondary">
                    {c._count.orders} order{c._count.orders === 1 ? "" : "s"}
                  </Badge>
                  <span>{c.phone ?? "No phone"}</span>
                  <span>Joined {formatDate(c.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden overflow-x-auto rounded-xl border border-border lg:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="p-3 font-medium">Name</th>
                  <th className="p-3 font-medium">Email</th>
                  <th className="p-3 font-medium">Role</th>
                  <th className="p-3 font-medium">Phone</th>
                  <th className="p-3 font-medium">Orders</th>
                  <th className="p-3 font-medium">Joined</th>
                  <th className="p-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/40">
                    <td className="p-3 font-medium">{c.name}</td>
                    <td className="p-3 text-muted-foreground">{c.email}</td>
                    <td className="p-3">
                      <Badge variant={c.role === "ADMIN" ? "default" : "secondary"}>
                        {c.role === "ADMIN" ? "Admin" : "Customer"}
                      </Badge>
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {c.phone ?? "—"}
                    </td>
                    <td className="p-3 tabular-nums">{c._count.orders}</td>
                    <td className="p-3 text-muted-foreground">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="p-3 text-right">
                      <CustomerRowActions id={c.id} name={c.name} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
