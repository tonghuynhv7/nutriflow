"use client";

import { createContext, use, useCallback, useMemo, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { toast } from "sonner";
import { FoodImage } from "@/components/shared/food-image";
import { NutritionFacts } from "@/components/shared/nutrition-facts";
import { PortionPicker, validGrams } from "@/components/shared/portion-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Chips } from "@/components/shared/chips";
import { relativeDate, todayKey } from "@/lib/dates";
import { fmt } from "@/lib/format";
import { getFood, MEALS, mealLabel, mealNow, searchFoods } from "@/lib/foods";
import { nutrientsFor } from "@/lib/nutrition";
import { useStore, useUserData } from "@/lib/store";
import type { DiaryEntry, Food, MealId } from "@/lib/types";

interface Request {
  meal?: MealId;
  date?: string;
  foodId?: string;
  /** Có giá trị khi sửa một món đã ghi. */
  entry?: DiaryEntry;
}

const Ctx = createContext<(r?: Request) => void>(() => {});
export const useAddFood = () => use(Ctx);

export const MEAL_OPTIONS = MEALS.map((m) => ({ value: m.id, label: m.label.replace("Bữa ", "").replace(/^./, (c) => c.toUpperCase()) }));

export function AddFoodProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<Request>({});
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);

  const show = useCallback((r: Request = {}) => {
    setRequest(r);
    setSession((n) => n + 1);
    setOpen(true);
  }, []);

  return (
    <Ctx value={show}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
          <AddFoodForm key={session} request={request} onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </Ctx>
  );
}

function AddFoodForm({ request, onDone }: { request: Request; onDone: () => void }) {
  const { entry } = request;
  const addEntry = useStore((s) => s.addEntry);
  const updateEntry = useStore((s) => s.updateEntry);
  const removeEntry = useStore((s) => s.removeEntry);
  const { entries } = useUserData();

  const [food, setFood] = useState<Food | undefined>(() => getFood(entry?.foodId ?? request.foodId ?? ""));
  const [grams, setGrams] = useState(String(entry?.grams ?? food?.serving.grams ?? 100));
  const [meal, setMeal] = useState<MealId>(entry?.meal ?? request.meal ?? mealNow());
  const [query, setQuery] = useState("");
  const date = entry?.date ?? request.date ?? todayKey();

  const results = useMemo(() => {
    if (query.trim()) return searchFoods(query).slice(0, 30);
    const recent = [...new Set(entries.slice(-20).reverse().map((e) => e.foodId))].slice(0, 4);
    const ids = [...new Set([...MEALS.find((m) => m.id === meal)!.suggestions, ...recent])];
    return ids.flatMap((id) => getFood(id) ?? []);
  }, [query, entries, meal]);

  const pick = (f: Food) => {
    setFood(f);
    setGrams(String(f.serving.grams));
  };

  if (!food) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Thêm món vào nhật ký</DialogTitle>
          <DialogDescription>{relativeDate(date)}</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm món, ví dụ: pho bo"
            aria-label="Tìm món ăn"
            className="pl-11"
          />
        </div>
        <p className="text-sm font-medium text-muted-foreground" aria-live="polite">
          {query.trim() ? `${results.length} kết quả` : `Gợi ý cho ${mealLabel(meal).toLowerCase()} và món gần đây`}
        </p>
        <ul className="-mx-2 h-[min(48dvh,24rem)] overflow-y-auto">
          {results.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                onClick={() => pick(f)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <FoodImage id={f.id} className="size-12 rounded-lg" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{f.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {f.serving.label}, {f.serving.grams} g
                  </span>
                </span>
                <span className="text-sm font-semibold tabular-nums">{fmt(nutrientsFor(f, f.serving.grams).kcal)} kcal</span>
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="px-2 py-8 text-center text-muted-foreground">Chưa có món này. Thử tên ngắn hơn hoặc một nguyên liệu chính.</li>
          )}
        </ul>
      </>
    );
  }

  const value = validGrams(grams);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value === null) return;
    if (entry) {
      updateEntry(entry.id, { grams: value, meal });
      toast.success(`Đã cập nhật ${food.name}`);
    } else {
      const id = addEntry({ foodId: food.id, date, meal, grams: value });
      toast.success(`Đã thêm ${food.name}`, {
        description: `${mealLabel(meal)}, ${fmt(nutrientsFor(food, value).kcal)} kcal`,
        action: { label: "Hoàn tác", onClick: () => removeEntry(id) },
      });
    }
    onDone();
  };

  return (
    <form onSubmit={submit} className="grid gap-5">
      <DialogHeader className="flex-row items-center gap-3 pr-10">
        {!entry && (
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Chọn món khác" onClick={() => setFood(undefined)}>
            <ArrowLeft />
          </Button>
        )}
        <FoodImage id={food.id} className="size-12 rounded-lg" />
        <div className="min-w-0">
          <DialogTitle className="pr-0">{food.name}</DialogTitle>
          <DialogDescription>{relativeDate(date)}</DialogDescription>
        </div>
      </DialogHeader>
      <PortionPicker food={food} grams={grams} onChange={setGrams} id="add-grams" />
      <div>
        <p className="mb-1.5 text-sm font-medium">Bữa ăn</p>
        <Chips label="Chọn bữa ăn" options={MEAL_OPTIONS} value={meal} onChange={setMeal} className="grid grid-cols-4" />
      </div>
      <NutritionFacts value={nutrientsFor(food, value ?? 0)} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>Hủy</Button>
        <Button type="submit" disabled={value === null}>{entry ? "Lưu thay đổi" : "Thêm vào nhật ký"}</Button>
      </DialogFooter>
    </form>
  );
}
