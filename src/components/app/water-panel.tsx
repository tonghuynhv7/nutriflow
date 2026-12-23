"use client";

import { motion } from "framer-motion";
import { Droplets, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Panel, PanelHeader } from "@/components/shared/panel";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/format";
import { useStore, useUserData } from "@/lib/store";
import { cn } from "@/lib/utils";

const GLASS = 250;

export function WaterPanel({ date, className }: { date: string; className?: string }) {
  const { water, profile } = useUserData();
  const setWater = useStore((s) => s.setWater);
  const ml = water[date] ?? 0;
  const goal = profile.waterGoal;
  const glasses = Math.ceil(goal / GLASS);

  const change = (delta: number) => {
    const next = Math.max(0, ml + delta);
    setWater(date, next);
    if (ml < goal && next >= goal) toast.success("Đã đủ nước cho ngày này", { description: `${fmt(next)} ml` });
  };

  return (
    <Panel className={cn("flex flex-col", className)}>
      <PanelHeader title="Nước uống" hint={`Mục tiêu ${fmt(goal)} ml`} action={<Droplets className="size-5 text-water" aria-hidden />} />
      <p className="flex items-baseline gap-1.5" aria-live="polite">
        <span className="text-4xl font-bold tracking-tight">{fmt(ml)}</span>
        <span className="text-muted-foreground">ml</span>
      </p>
      <div
        className="my-5 grid min-h-11 flex-1 gap-1.5"
        style={{ gridTemplateColumns: `repeat(${Math.min(glasses, 10)}, minmax(0, 1fr))` }}
        role="img"
        aria-label={`Đã uống ${fmt(ml)} trên ${fmt(goal)} ml`}
      >
        {Array.from({ length: glasses }, (_, i) => (
          <span key={i} className="relative min-h-11 overflow-hidden rounded-b-md rounded-t-[3px] bg-water-soft">
            <motion.span
              className="absolute inset-0 origin-bottom bg-water"
              initial={false}
              animate={{ scaleY: Math.min(1, Math.max(0, (ml - i * GLASS) / GLASS)) }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            />
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="icon" aria-label="Bớt 250 ml nước" disabled={ml === 0} onClick={() => change(-GLASS)}><Minus /></Button>
        <Button variant="secondary" className="flex-1 px-2" onClick={() => change(GLASS)}><Plus /> 250 ml</Button>
        <Button variant="secondary" className="flex-1 px-2" onClick={() => change(500)}><Plus /> 500 ml</Button>
      </div>
    </Panel>
  );
}
