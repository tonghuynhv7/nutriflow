"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Coffee, Cookie, Moon, Plus, Sun, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FoodImage } from "@/components/shared/food-image";
import { Button } from "@/components/ui/button";
import { entryNutrients, totalOf } from "@/lib/diary";
import { fmt } from "@/lib/format";
import { getFood, MEALS } from "@/lib/foods";
import { useStore } from "@/lib/store";
import type { DiaryEntry, MealId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAddFood } from "./add-food";

const ICONS: Record<MealId, React.ElementType> = { sang: Coffee, trua: Sun, toi: Moon, phu: Cookie };

export function MealCard({ meal, date, entries, target, className }: { meal: MealId; date: string; entries: DiaryEntry[]; target: number; className?: string }) {
  const openAdd = useAddFood();
  const removeEntry = useStore((s) => s.removeEntry);
  const restoreEntry = useStore((s) => s.restoreEntry);
  const info = MEALS.find((m) => m.id === meal)!;
  const Icon = ICONS[meal];
  const list = entries.filter((e) => e.meal === meal);

  const remove = (entry: DiaryEntry) => {
    removeEntry(entry.id);
    toast(`Đã xóa ${getFood(entry.foodId)?.name}`, { action: { label: "Hoàn tác", onClick: () => restoreEntry(entry) } });
  };

  return (
    <section aria-label={info.label} className={cn("flex flex-col rounded-2xl border bg-card p-4 shadow-card sm:p-5", className)}>
      <header className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-brand-soft text-brand-ink"><Icon className="size-5" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{info.label}</h3>
          <p className="text-sm text-muted-foreground tabular-nums">
            {fmt(totalOf(list).kcal)} / {fmt(target * info.share)} kcal
          </p>
        </div>
        <Button variant="ghost" size="icon" aria-label={`Thêm món vào ${info.label.toLowerCase()}`} onClick={() => openAdd({ meal, date })}><Plus /></Button>
      </header>
      {list.length === 0 ? (
        <button
          type="button"
          onClick={() => openAdd({ meal, date })}
          className="mt-4 flex-1 cursor-pointer rounded-xl border border-dashed px-4 py-6 text-sm text-muted-foreground transition-colors outline-none hover:border-brand hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Chưa có món nào. Thêm món đầu tiên
        </button>
      ) : (
        <ul className="mt-3 -mx-2">
          <AnimatePresence initial={false}>
            {list.map((entry) => {
              const food = getFood(entry.foodId);
              if (!food) return null;
              return (
                <motion.li
                  key={entry.id}
                  layout="position"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="group/row flex items-center rounded-xl hover:bg-muted"
                >
                  <button
                    type="button"
                    aria-label={`Sửa ${food.name}`}
                    onClick={() => openAdd({ entry })}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <FoodImage id={food.id} className="size-11 rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{food.name}</span>
                      <span className="block text-xs text-muted-foreground tabular-nums">{fmt(entry.grams)} g, {fmt(entryNutrients(entry).kcal)} kcal</span>
                    </span>
                  </button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Xóa ${food.name}`}
                    onClick={() => remove(entry)}
                    className="mr-1 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 />
                  </Button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
