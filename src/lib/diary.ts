import { getFood } from "./foods";
import { nutrientsFor, sumNutrients } from "./nutrition";
import type { DiaryEntry, Nutrients } from "./types";

export function entryNutrients(e: DiaryEntry): Nutrients {
  const food = getFood(e.foodId);
  return food ? nutrientsFor(food, e.grams) : { kcal: 0, protein: 0, carbs: 0, fat: 0 };
}

export const totalOf = (entries: DiaryEntry[]) => sumNutrients(entries.map(entryNutrients));

export interface DayTotal extends Nutrients {
  date: string;
  count: number;
}

export function dailyTotals(entries: DiaryEntry[], days: string[]): DayTotal[] {
  const groups = new Map<string, DiaryEntry[]>(days.map((d) => [d, []]));
  for (const e of entries) groups.get(e.date)?.push(e);
  return days.map((date) => {
    const list = groups.get(date)!;
    return { date, count: list.length, ...totalOf(list) };
  });
}

/** Trung bình chỉ tính trên những ngày có ghi nhật ký. */
export function averageLogged(days: DayTotal[]): Nutrients & { logged: number } {
  const logged = days.filter((d) => d.count > 0);
  const n = logged.length || 1;
  const s = sumNutrients(logged);
  return { logged: logged.length, kcal: s.kcal / n, protein: s.protein / n, carbs: s.carbs / n, fat: s.fat / n };
}

export function topFoods(entries: DiaryEntry[], limit = 5) {
  const map = new Map<string, { foodId: string; count: number; kcal: number }>();
  for (const e of entries) {
    const row = map.get(e.foodId) ?? { foodId: e.foodId, count: 0, kcal: 0 };
    row.count += 1;
    row.kcal += entryNutrients(e).kcal;
    map.set(e.foodId, row);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || b.kcal - a.kcal).slice(0, limit);
}

export function toCsv(days: DayTotal[], water: Record<string, number>): string {
  const rows = days.map((d) =>
    [d.date, d.count, Math.round(d.kcal), d.protein.toFixed(1), d.carbs.toFixed(1), d.fat.toFixed(1), water[d.date] ?? 0].join(","),
  );
  return ["Ngày,Số món,Năng lượng (kcal),Đạm (g),Tinh bột (g),Chất béo (g),Nước (ml)", ...rows].join("\r\n");
}
