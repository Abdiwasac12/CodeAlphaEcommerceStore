import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomerForm } from "@/components/admin/customer-form";
import { getAdminCustomerById } from "@/lib/admin";

export const metadata = { title: "Edit customer" };

type Params = Promise<{ id: string }>;

export default async function EditCustomerPage({ params }: { params: Params }) {
  const { id } = await params;
  const customer = await getAdminCustomerById(id);
  if (!customer) notFound();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon-sm">
          <Link href="/admin/customers" aria-label="Back to customers">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <h2 className="text-base font-semibold">Edit customer</h2>
      </div>
      <CustomerForm
        initial={{
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone ?? "",
          role: customer.role,
        }}
      />
    </div>
  );
}
