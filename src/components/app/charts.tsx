"use client";

import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { MACROS } from "@/components/shared/macro-bars";
import { fromKey, longDate, shortDate, weekday } from "@/lib/dates";
import type { DayTotal } from "@/lib/diary";
import { fmt } from "@/lib/format";
import { cn } from "@/lib/utils";

const kcalConfig = { kcal: { label: "Năng lượng", color: "var(--brand)" } } satisfies ChartConfig;
const macroConfig = {
  protein: { label: "Đạm", color: "var(--protein)" },
  carbs: { label: "Tinh bột", color: "var(--carbs)" },
  fat: { label: "Chất béo", color: "var(--fat)" },
} satisfies ChartConfig;

const tick = (days: number) => (key: string) => (days <= 7 ? weekday(key) : String(fromKey(key).getDate()));

function DayTooltip({ active, payload, target }: { active?: boolean; payload?: readonly { payload?: DayTotal }[]; target?: number }) {
  const day = payload?.[0]?.payload;
  if (!active || !day) return null;
  return (
    <div className="min-w-44 rounded-lg border bg-popover p-3 text-sm shadow-lg">
      <p className="font-semibold">{longDate(day.date)}</p>
      {day.count === 0 ? (
        <p className="mt-1 text-muted-foreground">Chưa ghi món nào</p>
      ) : (
        <dl className="mt-2 space-y-1">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Năng lượng</dt>
            <dd className="font-semibold">{fmt(day.kcal)} kcal</dd>
          </div>
          {target !== undefined && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Mục tiêu</dt>
              <dd>{fmt(target)} kcal</dd>
            </div>
          )}
          {target === undefined &&
            MACROS.map((m) => (
              <div key={m.key} className="flex justify-between gap-4">
                <dt className="flex items-center gap-2 text-muted-foreground"><span className={cn("size-2 rounded-full", m.color)} />{m.label}</dt>
                <dd>{fmt(day[m.key])} g</dd>
              </div>
            ))}
        </dl>
      )}
    </div>
  );
}

export function KcalChart({ days, target, highlight, className }: { days: DayTotal[]; target: number; highlight?: string; className?: string }) {
  const max = Math.max(target, ...days.map((d) => d.kcal)) * 1.05;
  const step = max > 3000 ? 1000 : 500;
  const ticks = Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
  return (
    <ChartContainer config={kcalConfig} className={cn("aspect-auto h-64 w-full", className)}>
      <BarChart accessibilityLayer data={days} margin={{ top: 20, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} tickFormatter={tick(days.length)} minTickGap={10} />
        <YAxis width={44} tickLine={false} axisLine={false} tickFormatter={fmt} ticks={ticks} domain={[0, ticks.at(-1)!]} />
        <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<DayTooltip target={target} />} />
        <Bar dataKey="kcal" maxBarSize={36} radius={[4, 4, 0, 0]} animationDuration={450}>
          {days.map((d) => (
            <Cell key={d.date} fill="var(--color-kcal)" fillOpacity={!highlight || d.date === highlight ? 1 : 0.45} />
          ))}
        </Bar>
        <ReferenceLine
          y={target}
          stroke="var(--muted-foreground)"
          strokeDasharray="4 4"
          label={{ value: `Mục tiêu ${fmt(target)}`, position: "insideTopRight", dy: -18, fill: "var(--muted-foreground)", fontSize: 12 }}
        />
      </BarChart>
    </ChartContainer>
  );
}

export function MacroChart({ days, className }: { days: DayTotal[]; className?: string }) {
  return (
    <>
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        {MACROS.map((m) => (
          <li key={m.key} className="flex items-center gap-2"><span className={cn("size-2.5 rounded-full", m.color)} aria-hidden />{m.label}</li>
        ))}
      </ul>
      <ChartContainer config={macroConfig} className={cn("aspect-auto h-64 w-full", className)}>
        <BarChart accessibilityLayer data={days} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} tickFormatter={tick(days.length)} minTickGap={10} />
          <YAxis width={44} tickLine={false} axisLine={false} tickFormatter={(v: number) => `${fmt(v)} g`} />
          <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<DayTooltip />} />
          {MACROS.map((m, i) => (
            <Bar key={m.key} dataKey={m.key} stackId="m" fill={`var(--color-${m.key})`} maxBarSize={36} stroke="var(--card)" strokeWidth={days.length > 7 ? 1 : 2} radius={i === 2 ? [4, 4, 0, 0] : 0} animationDuration={450} />
          ))}
        </BarChart>
      </ChartContainer>
    </>
  );
}

/** Cùng số liệu với biểu đồ, dành cho ai muốn đọc bảng hoặc dùng trình đọc màn hình. */
export function DayTable({ days }: { days: DayTotal[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-md text-sm">
        <thead className="text-left text-muted-foreground">
          <tr className="border-b">
            {["Ngày", "Năng lượng", "Đạm", "Tinh bột", "Chất béo"].map((h, i) => (
              <th key={h} scope="col" className={cn("py-2.5 font-medium", i && "text-right")}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {days.map((d) => (
            <tr key={d.date} className="border-b last:border-0">
              <th scope="row" className="py-2.5 text-left font-medium">{weekday(d.date)}, {shortDate(d.date)}</th>
              {d.count ? (
                <>
                  <td className="text-right font-semibold">{fmt(d.kcal)} kcal</td>
                  <td className="text-right">{fmt(d.protein)} g</td>
                  <td className="text-right">{fmt(d.carbs)} g</td>
                  <td className="text-right">{fmt(d.fat)} g</td>
                </>
              ) : (
                <td colSpan={4} className="text-right text-muted-foreground">Chưa ghi</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
