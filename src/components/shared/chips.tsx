"use client";

import { cn } from "@/lib/utils";

interface Props<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}

export function Chips<T extends string>({ label, options, value, onChange, className }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={cn("-mx-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-9 shrink-0 cursor-pointer rounded-full border px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:h-11",
            o.value === value
              ? "border-primary bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:border-brand hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
