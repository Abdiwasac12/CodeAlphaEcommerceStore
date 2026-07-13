"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ORDER_STATUSES } from "@/lib/validations";
import { adminUpdateOrder, deleteOrder } from "@/app/actions/admin";

type OrderData = {
  reference: string;
  status: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  notes: string | null;
  isRegistered: boolean;
};

type FormValues = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  notes: string;
};

export function AdminOrderEdit({ order }: { order: OrderData }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, startDelete] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      address: order.address,
      city: order.city,
      notes: order.notes ?? "",
    },
  });

  async function onSubmit(values: FormValues) {
    // Status is managed by the Fulfilment control; keep it unchanged here.
    const res = await adminUpdateOrder(order.reference, {
      ...values,
      status: order.status as (typeof ORDER_STATUSES)[number],
    });
    if (!res.ok) {
      if (res.fieldErrors) {
        for (const [k, m] of Object.entries(res.fieldErrors)) {
          if (m?.[0]) setError(k as keyof FormValues, { message: m[0] });
        }
      }
      toast.error(res.error);
      return;
    }
    toast.success(res.message ?? "Saved.");
    setEditing(false);
    router.refresh();
  }

  function onDelete() {
    startDelete(async () => {
      const res = await deleteOrder(order.reference);
      if (res.ok) {
        toast.success("Order deleted.");
        router.push("/admin/orders");
      } else {
        toast.error(res.error);
        setConfirmDelete(false);
      }
    });
  }

  if (editing) {
    return (
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 rounded-xl border border-border p-4"
      >
        <p className="text-sm font-semibold">Edit delivery details</p>
        <div className="space-y-3">
          <F label="Name" error={errors.customerName?.message}>
            <Input {...register("customerName")} />
          </F>
          <F label="Email" error={errors.customerEmail?.message}>
            <Input type="email" {...register("customerEmail")} />
          </F>
          <F label="Phone" error={errors.customerPhone?.message}>
            <Input {...register("customerPhone")} />
          </F>
          <F label="Address" error={errors.address?.message}>
            <Input {...register("address")} />
          </F>
          <F label="City" error={errors.city?.message}>
            <Input {...register("city")} />
          </F>
          <F label="Notes">
            <Textarea rows={2} {...register("notes")} />
          </F>
        </div>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              reset();
              setEditing(false);
            }}
            disabled={isSubmitting}
          >
            <X className="size-4" /> Cancel
          </Button>
          <Button type="submit" size="sm" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            Save
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-border p-4 text-sm">
      <div className="flex items-center justify-between">
        <p className="font-medium">Customer & delivery</p>
        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
          <Pencil className="size-3.5" /> Edit
        </Button>
      </div>
      <Separator />
      <div>
        <p className="text-xs font-medium text-muted-foreground">Customer</p>
        <p className="mt-1 font-medium">{order.customerName}</p>
        <p className="text-muted-foreground">{order.customerEmail}</p>
        <p className="text-muted-foreground">{order.customerPhone}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {order.isRegistered ? "Registered account" : "Guest checkout"}
        </p>
      </div>
      <Separator />
      <div>
        <p className="text-xs font-medium text-muted-foreground">
          Delivery address
        </p>
        <p className="mt-1 text-muted-foreground">
          {order.address}, {order.city}
        </p>
      </div>
      {order.notes && (
        <>
          <Separator />
          <div>
            <p className="text-xs font-medium text-muted-foreground">Notes</p>
            <p className="mt-1 text-muted-foreground italic">“{order.notes}”</p>
          </div>
        </>
      )}
      <Separator />
      {confirmDelete ? (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Delete this order permanently? This can&apos;t be undone.
          </p>
          <div className="flex gap-2">
            <Button
              variant="destructive"
              size="sm"
              onClick={onDelete}
              disabled={deleting}
            >
              {deleting && <Loader2 className="size-4 animate-spin" />}
              Delete order
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="destructive"
          size="sm"
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 className="size-4" /> Delete order
        </Button>
      )}
    </div>
  );
}

function F({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="mb-1.5">{label}</Label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
