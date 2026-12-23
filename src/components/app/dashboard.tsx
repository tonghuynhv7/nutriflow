"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { FoodImage } from "@/components/shared/food-image";
import { MacroBars } from "@/components/shared/macro-bars";
import { PageHeader, Panel, PanelHeader } from "@/components/shared/panel";
import { ProgressRing } from "@/components/shared/progress-ring";
import { Button, buttonVariants } from "@/components/ui/button";
import { lastDays, longDate, todayKey } from "@/lib/dates";
import { averageLogged, dailyTotals, totalOf } from "@/lib/diary";
import { fmt } from "@/lib/format";
import { getFood, MEALS, mealLabel, mealNow } from "@/lib/foods";
import { dailyTargets, nutrientsFor, percent } from "@/lib/nutrition";
import { useAccount, useStore, useUserData } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useAddFood } from "./add-food";
import { KcalChart } from "./charts";
import { MealCard } from "./meal-card";
import { WaterPanel } from "./water-panel";

export function Dashboard() {
  const { entries, profile } = useUserData();
  const { name, isDemo } = useAccount();
  const today = todayKey();
  const target = dailyTargets(profile);
  const todayEntries = entries.filter((e) => e.date === today);
  const total = totalOf(todayEntries);
  const left = target.kcal - total.kcal;
  const week = dailyTotals(entries, lastDays(today, 7));
  const avg = averageLogged(week);

  return (
    <>
      <PageHeader title={isDemo ? "Chào bạn" : `Chào ${name.split(/\s+/).at(-1)}`} description={longDate(today)} />
      <div className="grid gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-8">
          <PanelHeader title="Năng lượng hôm nay" hint={`Mục tiêu ${fmt(target.kcal)} kcal`} />
          <div className="@container">
          <div className="grid items-center gap-6 @sm:grid-cols-[10rem_minmax(0,1fr)] @lg:grid-cols-[13rem_minmax(0,1fr)] @lg:gap-10">
            <div className="mx-auto w-52 @sm:w-full">
              <ProgressRing value={total.kcal} max={target.kcal} label={`Đã ghi ${fmt(total.kcal)} trên ${fmt(target.kcal)} kcal, đạt ${percent(total.kcal, target.kcal)}%`}>
                <span className="text-sm text-muted-foreground">Đã ghi</span>
                <span className="text-4xl font-bold tracking-tight">{fmt(total.kcal)}</span>
                <span className="text-sm text-muted-foreground">kcal, {percent(total.kcal, target.kcal)}%</span>
              </ProgressRing>
            </div>
            <div>
              <p className="mb-5 text-lg font-semibold">
                {left >= 0 ? `Còn ${fmt(left)} kcal cho hôm nay` : `Vượt mục tiêu ${fmt(-left)} kcal`}
              </p>
              <MacroBars value={total} target={target} />
            </div>
          </div>
          </div>
        </Panel>
        <WaterPanel date={today} className="lg:col-span-4" />

        <QuickAdd className="lg:col-span-5" />
        <Panel className="flex min-w-0 flex-col lg:col-span-7">
          <PanelHeader
            title="7 ngày gần nhất"
            hint={avg.logged ? `Trung bình ${fmt(avg.kcal)} kcal trong ${avg.logged} ngày có ghi` : "Chưa có ngày nào được ghi"}
            action={<Link href="/thong-ke" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-mt-1 -mr-2")}>Chi tiết <ArrowRight /></Link>}
          />
          <KcalChart days={week} target={target.kcal} highlight={today} className="lg:h-auto lg:min-h-72 lg:flex-1" />
        </Panel>
      </div>

      <h2 className="mt-8 mb-4 text-lg font-semibold">Bữa ăn hôm nay</h2>
      <div className="grid gap-4 *:min-w-0 md:grid-cols-2 2xl:grid-cols-4">
        {MEALS.map((m) => <MealCard key={m.id} meal={m.id} date={today} entries={todayEntries} target={target.kcal} />)}
      </div>
    </>
  );
}

function QuickAdd({ className }: { className?: string }) {
  const openAdd = useAddFood();
  const addEntry = useStore((s) => s.addEntry);
  const removeEntry = useStore((s) => s.removeEntry);
  const meal = mealNow();
  const foods = MEALS.find((m) => m.id === meal)!.suggestions.flatMap((id) => getFood(id) ?? []);

  return (
    <Panel className={className}>
      <PanelHeader title="Thêm nhanh" hint={`Một khẩu phần vào ${mealLabel(meal).toLowerCase()}`} />
      <ul className="grid grid-cols-2 gap-3 *:min-w-0">
        {foods.map((f) => (
          <li key={f.id}>
            <button
              type="button"
              onClick={() => {
                const id = addEntry({ foodId: f.id, date: todayKey(), meal, grams: f.serving.grams });
                toast.success(`Đã thêm ${f.name}`, { action: { label: "Hoàn tác", onClick: () => removeEntry(id) } });
              }}
              aria-label={`Thêm ${f.serving.label} ${f.name}`}
              className="group w-full cursor-pointer overflow-hidden rounded-xl border text-left transition-colors outline-none hover:border-brand focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <FoodImage id={f.id} sizes="(min-width:1024px) 220px, 45vw" className="h-20 w-full" />
              <span className="flex items-center gap-2 p-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{f.name}</span>
                  <span className="block text-xs text-muted-foreground">{fmt(nutrientsFor(f, f.serving.grams).kcal)} kcal</span>
                </span>
                <Plus className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-brand" aria-hidden />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Button variant="secondary" className="mt-3 w-full" onClick={() => openAdd({ meal })}>Tìm món khác</Button>
    </Panel>
  );
}
