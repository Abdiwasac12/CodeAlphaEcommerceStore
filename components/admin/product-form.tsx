"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageUploader } from "@/components/admin/image-uploader";
import { ColorPicker } from "@/components/admin/color-picker";
import { SizeSelector } from "@/components/admin/size-selector";
import { CATEGORIES, GENDERS } from "@/lib/constants";
import type { ProductInput } from "@/lib/validations";
import { createProduct, updateProduct } from "@/app/actions/admin";

type FormValues = {
  name: string;
  slug: string;
  brand: string;
  category: string;
  gender: string;
  priceDollars: string;
  compareAtDollars: string;
  stock: string;
  rating: string;
  reviewCount: string;
  featured: boolean;
  isActive: boolean;
  description: string;
  images: string[];
  colors: string[];
  sizes: number[];
};

export type ProductFormInitial = {
  id?: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  gender: string;
  price: number;
  compareAt: number | null;
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  isActive: boolean;
  description: string;
  images: string[];
  colors: string[];
  sizes: number[];
};

const EMPTY: ProductFormInitial = {
  name: "",
  slug: "",
  brand: "",
  category: "Running",
  gender: "Unisex",
  price: 0,
  compareAt: null,
  stock: 0,
  rating: 0,
  reviewCount: 0,
  featured: false,
  isActive: true,
  description: "",
  images: [],
  colors: [],
  sizes: [39, 40, 41, 42, 43, 44, 45],
};

function toForm(p: ProductFormInitial): FormValues {
  return {
    name: p.name,
    slug: p.slug,
    brand: p.brand,
    category: p.category,
    gender: p.gender,
    priceDollars: p.price ? (p.price / 100).toString() : "",
    compareAtDollars: p.compareAt ? (p.compareAt / 100).toString() : "",
    stock: p.stock.toString(),
    rating: p.rating.toString(),
    reviewCount: p.reviewCount.toString(),
    featured: p.featured,
    isActive: p.isActive,
    description: p.description,
    images: p.images,
    colors: p.colors,
    sizes: p.sizes,
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const SERVER_TO_FORM: Record<string, keyof FormValues> = {
  price: "priceDollars",
  compareAt: "compareAtDollars",
};

export function ProductForm({ initial }: { initial?: ProductFormInitial }) {
  const router = useRouter();
  const base = initial ?? EMPTY;
  const isEdit = Boolean(initial?.id);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: toForm(base) });

  const nameValue = watch("name");
  const featured = watch("featured");
  const isActive = watch("isActive");
  const images = watch("images");
  const colors = watch("colors");
  const sizes = watch("sizes");

  async function onSubmit(values: FormValues) {
    const price = Math.round(parseFloat(values.priceDollars) * 100);
    const compareAtNum = values.compareAtDollars
      ? Math.round(parseFloat(values.compareAtDollars) * 100)
      : null;

    if (!Number.isFinite(price) || price <= 0) {
      setError("priceDollars", { message: "Enter a valid price" });
      return;
    }
    if (values.images.length === 0) {
      setError("images", { message: "Add at least one image" });
      return;
    }
    if (values.sizes.length === 0) {
      setError("sizes", { message: "Select at least one size" });
      return;
    }

    const payload: ProductInput = {
      name: values.name,
      slug: values.slug,
      brand: values.brand,
      category: values.category as ProductInput["category"],
      gender: values.gender as ProductInput["gender"],
      price,
      compareAt: compareAtNum,
      stock: Number(values.stock) || 0,
      rating: Number(values.rating) || 0,
      reviewCount: Number(values.reviewCount) || 0,
      featured: values.featured,
      isActive: values.isActive,
      description: values.description,
      images: values.images,
      colors: values.colors,
      sizes: values.sizes,
    };

    const result = isEdit
      ? await updateProduct(initial!.id!, payload)
      : await createProduct(payload);

    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [key, msgs] of Object.entries(result.fieldErrors)) {
          const field = SERVER_TO_FORM[key] ?? (key as keyof FormValues);
          if (msgs?.[0]) setError(field, { message: msgs[0] });
        }
      }
      toast.error(result.error);
      return;
    }

    toast.success(result.message ?? "Saved.");
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Main */}
        <div className="space-y-6">
          <section className="rounded-xl border border-border p-5">
            <h2 className="mb-4 text-sm font-semibold">Basics</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={errors.name?.message} className="sm:col-span-2">
                <Input {...register("name", { required: "Name is required" })} />
              </Field>
              <Field label="Slug" error={errors.slug?.message} className="sm:col-span-2">
                <div className="flex gap-2">
                  <Input {...register("slug", { required: "Slug is required" })} />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      setValue("slug", slugify(nameValue), { shouldValidate: true })
                    }
                  >
                    <Wand2 className="size-4" /> Auto
                  </Button>
                </div>
              </Field>
              <Field label="Brand" error={errors.brand?.message}>
                <Input {...register("brand", { required: "Brand is required" })} />
              </Field>
              <Field label="Category">
                <Select
                  defaultValue={base.category}
                  onValueChange={(v) => setValue("category", v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Gender">
                <Select
                  defaultValue={base.gender}
                  onValueChange={(v) => setValue("gender", v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GENDERS.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field
                label="Description"
                error={errors.description?.message}
                className="sm:col-span-2"
              >
                <Textarea
                  rows={5}
                  {...register("description", {
                    required: "Description is required",
                  })}
                />
              </Field>
            </div>
          </section>

          <section className="rounded-xl border border-border p-5">
            <h2 className="mb-1 text-sm font-semibold">Photos</h2>
            <p className="mb-4 text-xs text-muted-foreground">
              The first image is used as the main product photo.
            </p>
            <ImageUploader
              value={images}
              onChange={(urls) => {
                setValue("images", urls, { shouldDirty: true });
                if (urls.length > 0) clearErrors("images");
              }}
            />
            {errors.images && (
              <p className="mt-2 text-xs text-destructive">
                {errors.images.message}
              </p>
            )}
          </section>

          <section className="rounded-xl border border-border p-5">
            <h2 className="mb-4 text-sm font-semibold">Colors</h2>
            <ColorPicker
              value={colors}
              onChange={(next) => setValue("colors", next, { shouldDirty: true })}
            />
          </section>

          <section className="rounded-xl border border-border p-5">
            <h2 className="mb-4 text-sm font-semibold">Sizes (EU)</h2>
            <SizeSelector
              value={sizes}
              onChange={(next) => {
                setValue("sizes", next, { shouldDirty: true });
                if (next.length > 0) clearErrors("sizes");
              }}
            />
            {errors.sizes && (
              <p className="mt-2 text-xs text-destructive">
                {errors.sizes.message}
              </p>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <section className="rounded-xl border border-border p-5">
            <h2 className="mb-4 text-sm font-semibold">Pricing & stock</h2>
            <div className="space-y-4">
              <Field label="Price (USD)" error={errors.priceDollars?.message}>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="129.00"
                  {...register("priceDollars", { required: "Price is required" })}
                />
              </Field>
              <Field
                label="Compare-at (USD, optional)"
                error={errors.compareAtDollars?.message}
              >
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="159.00"
                  {...register("compareAtDollars")}
                />
              </Field>
              <Field label="Stock" error={errors.stock?.message}>
                <Input type="number" min="0" {...register("stock")} />
              </Field>
            </div>
          </section>

          <section className="rounded-xl border border-border p-5">
            <h2 className="mb-4 text-sm font-semibold">Visibility</h2>
            <div className="space-y-3">
              <ToggleRow
                label="Featured"
                hint="Show on the home page"
                checked={featured}
                onChange={(v) => setValue("featured", v)}
              />
              <ToggleRow
                label="Active"
                hint="Visible in the store"
                checked={isActive}
                onChange={(v) => setValue("isActive", v)}
              />
            </div>
          </section>

          <section className="rounded-xl border border-border p-5">
            <h2 className="mb-4 text-sm font-semibold">Ratings (optional)</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Rating" error={errors.rating?.message}>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  {...register("rating")}
                />
              </Field>
              <Field label="Reviews" error={errors.reviewCount?.message}>
                <Input type="number" min="0" {...register("reviewCount")} />
              </Field>
            </div>
          </section>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/admin/products")}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isEdit ? "Save changes" : "Create product"}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label className="mb-1.5">{label}</Label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 accent-primary"
      />
    </label>
  );
}
