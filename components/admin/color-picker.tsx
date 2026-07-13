"use client";

import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { COLOR_PRESETS, hexForColor } from "@/lib/colors";

export function ColorPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (colors: string[]) => void;
}) {
  const [custom, setCustom] = useState("");
  const selected = new Set(value.map((c) => c.toLowerCase()));

  function toggle(name: string) {
    if (selected.has(name.toLowerCase())) {
      onChange(value.filter((c) => c.toLowerCase() !== name.toLowerCase()));
    } else {
      onChange([...value, name]);
    }
  }

  function addCustom() {
    const name = custom.trim();
    if (!name) return;
    if (!selected.has(name.toLowerCase())) onChange([...value, name]);
    setCustom("");
  }

  // Custom (non-preset) selected colors, shown as removable chips.
  const presetNames = new Set(COLOR_PRESETS.map((c) => c.name.toLowerCase()));
  const customSelected = value.filter((c) => !presetNames.has(c.toLowerCase()));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {COLOR_PRESETS.map((c) => {
          const active = selected.has(c.name.toLowerCase());
          return (
            <button
              key={c.name}
              type="button"
              onClick={() => toggle(c.name)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-xs font-medium transition-colors",
                active
                  ? "border-primary bg-primary/10"
                  : "border-border hover:bg-muted"
              )}
            >
              <span
                className="flex size-4 items-center justify-center rounded-full border border-black/10"
                style={{ backgroundColor: c.hex }}
              >
                {active && (
                  <Check
                    className="size-3"
                    style={{
                      color: c.name === "White" ? "#111" : "#fff",
                    }}
                  />
                )}
              </span>
              {c.name}
            </button>
          );
        })}
      </div>

      {/* Custom colors */}
      {customSelected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {customSelected.map((name) => (
            <span
              key={name}
              className="flex items-center gap-1.5 rounded-full border border-primary bg-primary/10 py-1 pl-1 pr-1.5 text-xs font-medium"
            >
              <span
                className="size-4 rounded-full border border-black/10"
                style={{ backgroundColor: hexForColor(name) }}
              />
              {name}
              <button
                type="button"
                onClick={() => toggle(name)}
                aria-label={`Remove ${name}`}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Add a custom color name"
          className="h-9"
        />
        <Button type="button" variant="outline" onClick={addCustom}>
          <Plus className="size-4" /> Add
        </Button>
      </div>
    </div>
  );
}
