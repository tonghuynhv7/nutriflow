"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Copy, Plus } from "lucide-react";
import { toast } from "sonner";
import { MacroBars } from "@/components/shared/macro-bars";
import { PageHeader, Panel, PanelHeader } from "@/components/shared/panel";
import { Button } from "@/components/ui/button";
import { addDays, fromKey, longDate, relativeDate, todayKey, weekday, weekOf } from "@/lib/dates";
import { dailyTotals, totalOf } from "@/lib/diary";
import { fmt } from "@/lib/format";
import { MEALS } from "@/lib/foods";
import { dailyTargets, percent } from "@/lib/nutrition";
import { useStore, useUserData } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useAddFood } from "./add-food";
import { MealCard } from "./meal-card";
import { WaterPanel } from "./water-panel";

export function Diary() {
  const today = todayKey();
  const [date, setDate] = useState(today);
  const { entries, profile } = useUserData();
  const copyDay = useStore((s) => s.copyDay);
  const openAdd = useAddFood();
  const target = dailyTargets(profile);
  const dayEntries = entries.filter((e) => e.date === date);
  const total = totalOf(dayEntries);
  const yesterday = addDays(date, -1);
  const canCopy = dayEntries.length === 0 && entries.some((e) => e.date === yesterday);

  return (
    <>
      <PageHeader title="Nhật ký ăn uống" description={date === today ? `Hôm nay, ${longDate(date).toLowerCase()}` : longDate(date)}>
        {canCopy && (
          <Button variant="outline" onClick={() => toast.success(`Đã chép ${copyDay(yesterday, date)} món từ hôm trước`)}><Copy /> Chép từ hôm trước</Button>
        )}
        <Button onClick={() => openAdd({ date })}><Plus /> Thêm món</Button>
      </PageHeader>

      <div className="mb-4 flex items-center gap-1 rounded-2xl border bg-card p-2 shadow-card sm:gap-2">
        <Button variant="ghost" size="icon" aria-label="Tuần trước" onClick={() => setDate(addDays(date, -7))}><ChevronLeft /></Button>
        <div className="grid flex-1 grid-cols-7 gap-1">
          {dailyTotals(entries, weekOf(date)).map((d) => {
            const active = d.date === date;
            return (
              <button
                key={d.date}
                type="button"
                disabled={d.date > today}
                aria-pressed={active}
                aria-label={`${longDate(d.date)}, ${d.count ? `${fmt(d.kcal)} kcal` : "chưa ghi"}`}
                onClick={() => setDate(d.date)}
                className={cn(
                  "flex cursor-pointer flex-col items-center gap-1 rounded-xl py-2 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40",
                  active ? "bg-primary text-primary-foreground" : "enabled:hover:bg-muted",
                )}
              >
                <span className={cn("text-xs", !active && "text-muted-foreground")}>{weekday(d.date)}</span>
                <span className="font-semibold tabular-nums">{fromKey(d.date).getDate()}</span>
                <span className={cn("size-1.5 rounded-full", d.count ? (active ? "bg-primary-foreground" : "bg-brand") : "bg-transparent")} />
              </button>
            );
          })}
        </div>
        <Button variant="ghost" size="icon" aria-label="Tuần sau" disabled={weekOf(date)[6] >= today} onClick={() => setDate(addDays(date, 7) > today ? today : addDays(date, 7))}><ChevronRight /></Button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem] xl:grid-cols-[1fr_22rem]">
        <div className="order-2 grid min-w-0 gap-4 *:min-w-0 lg:order-1">
          {MEALS.map((m) => <MealCard key={`${date}-${m.id}`} meal={m.id} date={date} entries={dayEntries} target={target.kcal} />)}
        </div>
        <div className="order-1 grid min-w-0 gap-4 lg:sticky lg:top-20 lg:order-2">
          <Panel>
            <PanelHeader title={`Tổng ${relativeDate(date).toLowerCase()}`} hint={`${dayEntries.length} món đã ghi`} />
            <p className="flex items-baseline gap-1.5">
              <span className="text-4xl font-bold tracking-tight">{fmt(total.kcal)}</span>
              <span className="text-muted-foreground">/ {fmt(target.kcal)} kcal</span>
            </p>
            <div className="mt-3 mb-6 h-2.5 overflow-hidden rounded-full bg-brand-soft" aria-hidden>
              <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${Math.min(100, percent(total.kcal, target.kcal))}%` }} />
            </div>
            <MacroBars value={total} target={target} />
          </Panel>
          <WaterPanel date={date} />
        </div>
      </div>
    </>
  );
}
