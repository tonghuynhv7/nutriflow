"use client";

import { useState } from "react";
import { ChartColumn, ChevronLeft, ChevronRight, Download, Plus } from "lucide-react";
import { toast } from "sonner";
import { FoodImage } from "@/components/shared/food-image";
import { EmptyState, PageHeader, Panel, PanelHeader } from "@/components/shared/panel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { addDays, addMonths, fromKey, monthOf, shortDate, todayKey, weekOf } from "@/lib/dates";
import { averageLogged, dailyTotals, toCsv, topFoods } from "@/lib/diary";
import { download } from "@/lib/download";
import { fmt } from "@/lib/format";
import { getFood } from "@/lib/foods";
import { dailyTargets, percent } from "@/lib/nutrition";
import { useUserData } from "@/lib/store";
import { useAddFood } from "./add-food";
import { DayTable, KcalChart, MacroChart } from "./charts";

type Range = "tuan" | "thang";

export function Stats() {
  const today = todayKey();
  const [range, setRange] = useState<Range>("tuan");
  const [anchor, setAnchor] = useState(today);
  const [asTable, setAsTable] = useState(false);
  const { entries, water, profile } = useUserData();
  const openAdd = useAddFood();

  const target = dailyTargets(profile);
  const dates = range === "tuan" ? weekOf(anchor) : monthOf(anchor);
  const days = dailyTotals(entries, dates);
  const avg = averageLogged(days);
  // Ngày hôm nay chưa kết thúc nên không xét đạt hay chưa đạt.
  const finished = days.filter((d) => d.count > 0 && d.date < today);
  const onTarget = finished.filter((d) => Math.abs(d.kcal - target.kcal) <= target.kcal * 0.1).length;
  const waterDays = dates.filter((d) => water[d]);
  const avgWater = waterDays.reduce((s, d) => s + water[d], 0) / (waterDays.length || 1);
  const inRange = new Set(dates);
  const top = topFoods(entries.filter((e) => inRange.has(e.date)));

  const move = (dir: 1 | -1) => {
    const next = range === "tuan" ? addDays(anchor, dir * 7) : addMonths(anchor, dir);
    setAnchor(next > today ? today : next);
  };
  const title =
    range === "tuan"
      ? `${shortDate(dates[0])} - ${shortDate(dates[6])}`
      : `Tháng ${fromKey(anchor).getMonth() + 1}/${fromKey(anchor).getFullYear()}`;

  const kpis = [
    { label: "Trung bình mỗi ngày", value: fmt(avg.kcal), unit: "kcal", note: `${percent(avg.kcal, target.kcal)}% mục tiêu` },
    { label: "Ngày sát mục tiêu", value: `${onTarget}/${finished.length}`, unit: "ngày", note: "Chênh không quá 10%" },
    { label: "Đạm trung bình", value: fmt(avg.protein), unit: "g", note: `Mục tiêu ${fmt(target.protein)} g` },
    { label: "Nước trung bình", value: fmt(avgWater), unit: "ml", note: `Mục tiêu ${fmt(profile.waterGoal)} ml` },
  ];

  return (
    <>
      <PageHeader title="Thống kê dinh dưỡng" description="Trung bình chỉ tính trên những ngày bạn có ghi nhật ký.">
        <Button
          variant="outline"
          disabled={avg.logged === 0}
          onClick={() => {
            download(`nutriflow-${dates[0]}-${dates.at(-1)}.csv`, "\uFEFF" + toCsv(days, water), "text/csv;charset=utf-8");
            toast.success("Đã xuất file CSV");
          }}
        >
          <Download /> Xuất CSV
        </Button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={range} onValueChange={(v) => { setRange(v as Range); setAnchor(today); }}>
          <TabsList><TabsTrigger value="tuan">Theo tuần</TabsTrigger><TabsTrigger value="thang">Theo tháng</TabsTrigger></TabsList>
        </Tabs>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Kỳ trước" onClick={() => move(-1)}><ChevronLeft /></Button>
          <p className="min-w-32 text-center font-semibold tabular-nums" aria-live="polite">{title}</p>
          <Button variant="ghost" size="icon" aria-label="Kỳ sau" disabled={dates.at(-1)! >= today} onClick={() => move(1)}><ChevronRight /></Button>
        </div>
      </div>

      {avg.logged === 0 ? (
        <Panel>
          <EmptyState icon={ChartColumn} title="Chưa có dữ liệu trong khoảng này" text="Ghi vài bữa ăn, biểu đồ sẽ tự hiện ở đây.">
            <Button onClick={() => openAdd()}><Plus /> Thêm món</Button>
          </EmptyState>
        </Panel>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          <Panel className="p-0 sm:p-0 lg:col-span-12">
            <dl className="grid grid-cols-2 lg:grid-cols-4">
              {kpis.map((k, i) => (
                <div key={k.label} className={["p-5 sm:p-6", i % 2 ? "border-l" : "", i > 1 ? "border-t lg:border-t-0" : "", i === 2 ? "lg:border-l" : ""].join(" ")}>
                  <dt className="text-sm text-muted-foreground">{k.label}</dt>
                  <dd className="mt-1.5"><span className="text-2xl font-bold tracking-tight sm:text-3xl">{k.value}</span> <span className="text-sm text-muted-foreground">{k.unit}</span></dd>
                  <dd className="mt-1 text-sm text-muted-foreground">{k.note}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel className="min-w-0 lg:col-span-12">
            <PanelHeader
              title="Năng lượng theo ngày"
              hint={`${avg.logged} ngày có ghi`}
              action={<Button variant="secondary" size="sm" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>{asTable ? "Xem biểu đồ" : "Xem bảng số liệu"}</Button>}
            />
            {asTable ? <DayTable days={days} /> : <KcalChart key={title} days={days} target={target.kcal} className="h-72" />}
          </Panel>

          <Panel className="min-w-0 lg:col-span-7">
            <PanelHeader title="Đạm, tinh bột và chất béo" hint="Số gram mỗi ngày" />
            <MacroChart key={title} days={days} />
          </Panel>

          <Panel className="lg:col-span-5">
            <PanelHeader title="Món ăn nhiều nhất" />
            <ol className="space-y-1">
              {top.map((t) => {
                const food = getFood(t.foodId);
                if (!food) return null;
                return (
                  <li key={t.foodId} className="flex items-center gap-3 py-1.5">
                    <FoodImage id={food.id} className="size-12 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{food.name}</p>
                      <p className="text-sm text-muted-foreground">Tổng {fmt(t.kcal)} kcal</p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums">{t.count} lần</p>
                  </li>
                );
              })}
            </ol>
          </Panel>
        </div>
      )}
    </>
  );
}
