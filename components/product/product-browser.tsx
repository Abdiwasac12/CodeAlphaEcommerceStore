"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "./product-card";
import type { ProductDTO } from "@/lib/types";
import { CATEGORIES, GENDERS, SORT_OPTIONS } from "@/lib/constants";

export type Filters = {
  q: string;
  category: string;
  gender: string;
  sort: string;
};

const ALL = "all";
const EMPTY: Filters = { q: "", category: "", gender: "", sort: "newest" };

function buildParams(f: Filters): string {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.category) params.set("category", f.category);
  if (f.gender) params.set("gender", f.gender);
  if (f.sort && f.sort !== "newest") params.set("sort", f.sort);
  return params.toString();
}

function paramsToFilters(sp: URLSearchParams): Filters {
  return {
    q: sp.get("q") ?? "",
    category: sp.get("category") ?? "",
    gender: sp.get("gender") ?? "",
    sort: sp.get("sort") ?? "newest",
  };
}

async function fetchProducts(f: Filters): Promise<ProductDTO[]> {
  const res = await fetch(`/api/products?${buildParams(f)}`);
  if (!res.ok) throw new Error("Failed to load products");
  const data = await res.json();
  return data.products as ProductDTO[];
}

export function ProductBrowser({
  initialProducts,
  initialFilters,
}: {
  initialProducts: ProductDTO[];
  initialFilters: Filters;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  // The URL is the single source of truth for filters. Both the controls here
  // and links elsewhere (navbar, home page) drive it, so results always stay
  // in sync without a manual refresh.
  const filters = useMemo(() => paramsToFilters(searchParams), [searchParams]);

  const [searchInput, setSearchInput] = useState(filters.q);

  // Reflect external changes to `q` (e.g. the navbar search) into the box.
  useEffect(() => {
    setSearchInput(filters.q);
  }, [filters.q]);

  const pushFilters = useCallback(
    (next: Filters) => {
      const qs = buildParams(next);
      startTransition(() => {
        router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [pathname, router]
  );

  // Debounce the search box into the URL.
  useEffect(() => {
    if (searchInput === filters.q) return;
    const t = setTimeout(() => {
      pushFilters({ ...filters, q: searchInput });
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput, filters, pushFilters]);

  const update = useCallback(
    (patch: Partial<Filters>) =>
      pushFilters({ ...filters, q: searchInput, ...patch }),
    [filters, searchInput, pushFilters]
  );

  const { data, isFetching, isError } = useQuery({
    queryKey: ["products", filters],
    queryFn: () => fetchProducts(filters),
    initialData:
      buildParams(filters) === buildParams(initialFilters)
        ? initialProducts
        : undefined,
    placeholderData: keepPreviousData,
  });

  const hasActiveFilters =
    Boolean(filters.q || filters.category || filters.gender) ||
    filters.sort !== "newest";

  const clearAll = useCallback(() => {
    setSearchInput("");
    pushFilters(EMPTY);
  }, [pushFilters]);

  const products = data ?? [];

  return (
    <div>
      <div className="mb-6 flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          {filters.category || "All sneakers"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isFetching && !data
            ? "Loading..."
            : `${products.length} product${products.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {/* Controls */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search sneakers..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="hidden size-4 text-muted-foreground sm:block" />
          <Select
            value={filters.category || ALL}
            onValueChange={(v) => update({ category: v === ALL ? "" : v })}
          >
            <SelectTrigger className="w-[130px]" size="sm">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.gender || ALL}
            onValueChange={(v) => update({ gender: v === ALL ? "" : v })}
          >
            <SelectTrigger className="w-[110px]" size="sm">
              <SelectValue placeholder="Gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Everyone</SelectItem>
              {GENDERS.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.sort} onValueChange={(v) => update({ sort: v })}>
            <SelectTrigger className="w-[160px]" size="sm">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <X className="size-4" /> Clear
            </Button>
          )}
        </div>
      </div>

      {/* Results */}
      {isError ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          Something went wrong loading products. Please try again.
        </p>
      ) : isFetching && !data ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] rounded-xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            No products match your filters.
          </p>
          <Button variant="outline" onClick={clearAll}>
            Clear filters
          </Button>
        </div>
      ) : (
        <div
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
          style={{ opacity: isFetching ? 0.6 : 1 }}
        >
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
