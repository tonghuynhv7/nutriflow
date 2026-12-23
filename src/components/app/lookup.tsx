"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { toast } from "sonner";
import { Chips } from "@/components/shared/chips";
import { FoodImage } from "@/components/shared/food-image";
import { NutritionFacts } from "@/components/shared/nutrition-facts";
import { EmptyState, PageHeader, Panel } from "@/components/shared/panel";
import { PortionPicker, validGrams } from "@/components/shared/portion-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { todayKey } from "@/lib/dates";
import { fmt, fmt1 } from "@/lib/format";
import { categoriesOf, FOODS, getFood, mealLabel, mealNow, searchFoods } from "@/lib/foods";
import { dailyTargets, nutrientsFor, percent } from "@/lib/nutrition";
import { useStore, useUserData } from "@/lib/store";
import type { MealId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MEAL_OPTIONS, useAddFood } from "./add-food";

const CATEGORIES = [{ value: "all", label: "Tất cả" }, ...categoriesOf().map((c) => ({ value: c, label: c }))];

export function Lookup() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [foodId, setFoodId] = useState("pho-bo");
  const [grams, setGrams] = useState("500");
  const [meal, setMeal] = useState<MealId>(mealNow);
  const openAdd = useAddFood();
  const { profile } = useUserData();
  const addEntry = useStore((s) => s.addEntry);
  const removeEntry = useStore((s) => s.removeEntry);

  const list = useMemo(
    () => searchFoods(query).filter((f) => category === "all" || f.category === category),
    [query, category],
  );
  const food = getFood(foodId)!;
  const value = validGrams(grams);
  const result = nutrientsFor(food, value ?? 0);

  const select = (id: string) => {
    setFoodId(id);
    setGrams(String(getFood(id)!.serving.grams));
    // Màn hình hẹp không đủ chỗ cho bảng tính bên cạnh nên mở trong hộp thoại.
    if (window.matchMedia("(max-width: 1023px)").matches) openAdd({ foodId: id });
  };

  const add = () => {
    if (value === null) return;
    const id = addEntry({ foodId, date: todayKey(), meal, grams: value });
    toast.success(`Đã thêm ${food.name}`, {
      description: `${mealLabel(meal)} hôm nay, ${fmt(result.kcal)} kcal`,
      action: { label: "Hoàn tác", onClick: () => removeEntry(id) },
    });
  };

  return (
    <>
      <PageHeader title="Tra cứu và tính calo" description="Chọn món, chỉnh khẩu phần và xem ngay năng lượng cùng ba nhóm chất chính." />
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_24rem]">
        <div className="hidden lg:block lg:sticky lg:top-20 lg:order-2">
          <Panel className="grid gap-5">
            <div className="flex items-center gap-4">
              <FoodImage id={food.id} sizes="80px" className="size-20 rounded-xl" />
              <div>
                <h2 className="text-lg font-semibold">{food.name}</h2>
                <p className="text-sm text-muted-foreground">{fmt(food.per100.kcal)} kcal trên 100 g</p>
              </div>
            </div>
            <PortionPicker food={food} grams={grams} onChange={setGrams} id="lookup-grams" />
            <NutritionFacts value={result} />
            <p className="-mt-2 text-sm text-muted-foreground">
              Bằng {percent(result.kcal, dailyTargets(profile).kcal)}% mục tiêu năng lượng mỗi ngày của bạn.
            </p>
            <div>
              <p className="mb-1.5 text-sm font-medium">Thêm vào hôm nay</p>
              <Chips label="Chọn bữa ăn" options={MEAL_OPTIONS} value={meal} onChange={setMeal} className="grid grid-cols-4" />
            </div>
            <Button size="lg" onClick={add} disabled={value === null}>Thêm vào nhật ký</Button>
          </Panel>
        </div>

        <Panel className="min-w-0">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm món hoặc nguyên liệu, gõ không dấu cũng được" aria-label="Tìm thực phẩm" className="pl-11" />
          </div>
          <Chips label="Lọc theo nhóm" options={CATEGORIES} value={category} onChange={setCategory} className="mt-3" />
          <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">{list.length} trên {FOODS.length} món</p>
          {list.length === 0 ? (
            <EmptyState icon={SearchX} title="Không tìm thấy món phù hợp" text="Thử tên ngắn hơn hoặc bỏ bộ lọc nhóm món.">
              <Button variant="outline" onClick={() => { setQuery(""); setCategory("all"); }}>Xóa bộ lọc</Button>
            </EmptyState>
          ) : (
            <ul className="mt-2 -mx-2 grid *:min-w-0 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {list.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    aria-pressed={f.id === foodId}
                    onClick={() => select(f.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                      f.id === foodId ? "hover:bg-muted lg:bg-brand-soft lg:hover:bg-brand-soft" : "hover:bg-muted",
                    )}
                  >
                    <FoodImage id={f.id} className="size-13 rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{f.name}</span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {f.serving.label}, đạm {fmt1(nutrientsFor(f, f.serving.grams).protein)} g
                      </span>
                    </span>
                    <span className="text-right text-sm tabular-nums">
                      <span className="block font-semibold">{fmt(nutrientsFor(f, f.serving.grams).kcal)}</span>
                      <span className="block text-xs text-muted-foreground">kcal</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">Giá trị là ước tính cho khẩu phần phổ biến. Món thực tế thay đổi theo cách nấu và nguyên liệu.</p>
    </>
  );
}
