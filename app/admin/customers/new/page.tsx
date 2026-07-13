import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomerForm } from "@/components/admin/customer-form";

export const metadata = { title: "New customer" };

export default function NewCustomerPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon-sm">
          <Link href="/admin/customers" aria-label="Back to customers">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <h2 className="text-base font-semibold">Add customer</h2>
      </div>
      <CustomerForm />
    </div>
  );
}
