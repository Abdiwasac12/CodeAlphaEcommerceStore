"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Common EU sneaker size range.
const DEFAULT_RANGE = Array.from({ length: 14 }, (_, i) => 35 + i); // 35–48

export function SizeSelector({
  value,
  onChange,
}: {
  value: number[];
  onChange: (sizes: number[]) => void;
}) {
  const [custom, setCustom] = useState("");
  const selected = new Set(value);

  // Merge the default range with any custom sizes already chosen.
  const all = Array.from(new Set([...DEFAULT_RANGE, ...value])).sort(
    (a, b) => a - b
  );

  function toggle(size: number) {
    if (selected.has(size)) onChange(value.filter((s) => s !== size));
    else onChange([...value, size].sort((a, b) => a - b));
  }

  function addCustom() {
    const n = parseInt(custom, 10);
    if (!Number.isFinite(n) || n <= 0) return;
    if (!selected.has(n)) onChange([...value, n].sort((a, b) => a - b));
    setCustom("");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {value.length} size{value.length === 1 ? "" : "s"} selected
        </p>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => onChange([...DEFAULT_RANGE])}
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Select all
          </button>
          <span className="text-xs text-muted-foreground">·</span>
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {all.map((size) => {
          const active = selected.has(size);
          return (
            <button
              key={size}
              type="button"
              onClick={() => toggle(size)}
              className={cn(
                "flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:bg-muted"
              )}
            >
              {size}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        <Input
          type="number"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Add another size"
          className="h-9 w-40"
        />
        <Button type="button" variant="outline" onClick={addCustom}>
          <Plus className="size-4" /> Add
        </Button>
      </div>
    </div>
  );
}
