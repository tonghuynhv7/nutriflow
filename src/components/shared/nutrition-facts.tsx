import { fmt, fmt1 } from "@/lib/format";
import type { Nutrients } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MACROS } from "./macro-bars";

export function NutritionFacts({ value, className }: { value: Nutrients; className?: string }) {
  return (
    <div className={cn("rounded-xl bg-brand-soft p-4 text-brand-ink", className)} aria-live="polite">
      <p className="flex items-baseline gap-1.5">
        <span className="text-3xl font-bold tracking-tight">{fmt(value.kcal)}</span>
        <span className="text-sm font-medium">kcal</span>
      </p>
      <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
        {MACROS.map((m) => (
          <div key={m.key}>
            <dt className="flex items-center gap-1.5 text-xs">
              <span className={cn("size-2 rounded-full", m.color)} aria-hidden />
              {m.label}
            </dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{fmt1(value[m.key])} g</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
