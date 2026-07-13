"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLES } from "@/lib/validations";
import { createCustomer, updateCustomer } from "@/app/actions/admin";

type FormValues = {
  name: string;
  email: string;
  phone: string;
  role: string;
  password: string;
  newPassword: string;
};

export type CustomerFormInitial = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
};

export function CustomerForm({ initial }: { initial?: CustomerFormInitial }) {
  const router = useRouter();
  const isEdit = Boolean(initial);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: initial?.name ?? "",
      email: initial?.email ?? "",
      phone: initial?.phone ?? "",
      role: initial?.role ?? "USER",
      password: "",
      newPassword: "",
    },
  });

  const role = watch("role");

  async function onSubmit(values: FormValues) {
    const result = isEdit
      ? await updateCustomer(initial!.id, {
          name: values.name,
          email: values.email,
          phone: values.phone,
          role: values.role as (typeof ROLES)[number],
          newPassword: values.newPassword,
        })
      : await createCustomer({
          name: values.name,
          email: values.email,
          phone: values.phone,
          role: values.role as (typeof ROLES)[number],
          password: values.password,
        });

    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [k, m] of Object.entries(result.fieldErrors)) {
          if (m?.[0]) setError(k as keyof FormValues, { message: m[0] });
        }
      }
      toast.error(result.error);
      return;
    }

    toast.success(result.message ?? "Saved.");
    router.push("/admin/customers");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-lg space-y-4 rounded-xl border border-border p-5"
    >
      <Field label="Full name" error={errors.name?.message}>
        <Input {...register("name", { required: "Name is required" })} />
      </Field>
      <Field label="Email" error={errors.email?.message}>
        <Input
          type="email"
          {...register("email", { required: "Email is required" })}
        />
      </Field>
      <Field label="Phone (optional)" error={errors.phone?.message}>
        <Input {...register("phone")} placeholder="+252 61 234 5678" />
      </Field>
      <Field label="Role" error={errors.role?.message}>
        <Select value={role} onValueChange={(v) => setValue("role", v)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {r === "ADMIN" ? "Admin" : "Customer"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      {isEdit ? (
        <Field
          label="New password (leave blank to keep current)"
          error={errors.newPassword?.message}
        >
          <Input
            type="password"
            autoComplete="new-password"
            {...register("newPassword")}
          />
        </Field>
      ) : (
        <Field label="Password" error={errors.password?.message}>
          <Input
            type="password"
            autoComplete="new-password"
            {...register("password", { required: "Password is required" })}
          />
        </Field>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/admin/customers")}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isEdit ? "Save changes" : "Create customer"}
        </Button>
      </div>
    </form>
  );
}

function Field({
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
