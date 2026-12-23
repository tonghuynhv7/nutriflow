"use client";

import { motion } from "framer-motion";
import { fmt } from "@/lib/format";
import type { Nutrients } from "@/lib/types";
import { cn } from "@/lib/utils";

export const MACROS = [
  { key: "protein", label: "Đạm", long: "Protein", color: "bg-protein" },
  { key: "carbs", label: "Tinh bột", long: "Carb", color: "bg-carbs" },
  { key: "fat", label: "Chất béo", long: "Fat", color: "bg-fat" },
] as const;

export function MacroBars({ value, target, className }: { value: Nutrients; target: Nutrients; className?: string }) {
  return (
    <dl className={cn("space-y-4", className)}>
      {MACROS.map((m) => {
        const ratio = target[m.key] > 0 ? Math.min(value[m.key] / target[m.key], 1) : 0;
        return (
          <div key={m.key}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <dt className="flex items-center gap-2 font-medium whitespace-nowrap">
                <span className={cn("size-2.5 shrink-0 rounded-full", m.color)} aria-hidden />
                {m.label} <span className="font-normal text-muted-foreground">({m.long})</span>
              </dt>
              <dd className="whitespace-nowrap tabular-nums">
                <span className="font-semibold">{fmt(value[m.key])}</span>
                <span className="text-muted-foreground"> / {fmt(target[m.key])} g</span>
              </dd>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
              <motion.div
                className={cn("h-full w-full origin-left rounded-full", m.color)}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: ratio }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </div>
        );
      })}
    </dl>
  );
}
