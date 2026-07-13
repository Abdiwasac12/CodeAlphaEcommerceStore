"use client";

import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfileSchema } from "@/lib/validations";
import { updateProfile } from "@/app/actions/account";

type FormValues = z.infer<typeof updateProfileSchema>;

export function ProfileForm({
  defaultValues,
}: {
  defaultValues: { name: string; email: string; phone: string };
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(updateProfileSchema as never) as Resolver<FormValues>,
    defaultValues,
  });

  async function onSubmit(values: FormValues) {
    const result = await updateProfile(values);
    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [key, messages] of Object.entries(result.fieldErrors)) {
          if (messages?.[0]) {
            setError(key as keyof FormValues, { message: messages[0] });
          }
        }
      }
      toast.error(result.error);
      return;
    }
    toast.success(result.message);
    reset(values);
    queryClient.invalidateQueries({ queryKey: ["me"] });
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="name" className="mb-1.5">
          Full name
        </Label>
        <Input id="name" {...register("name")} />
        {errors.name && (
          <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>
        )}
      </div>
      <div>
        <Label htmlFor="email" className="mb-1.5">
          Email
        </Label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email && (
          <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>
      <div>
        <Label htmlFor="phone" className="mb-1.5">
          Phone <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Input id="phone" {...register("phone")} placeholder="+252 61 234 5678" />
        {errors.phone && (
          <p className="mt-1 text-xs text-destructive">{errors.phone.message}</p>
        )}
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          Save changes
        </Button>
      </div>
    </form>
  );
}
