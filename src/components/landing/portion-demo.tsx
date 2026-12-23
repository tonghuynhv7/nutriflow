"use client";

import { useState } from "react";
import { FoodImage } from "@/components/shared/food-image";
import { NutritionFacts } from "@/components/shared/nutrition-facts";
import { PortionPicker, validGrams } from "@/components/shared/portion-picker";
import { getFood } from "@/lib/foods";
import { nutrientsFor } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

const CHOICES = ["pho-bo", "com-tam", "banh-mi", "goi-cuon"].map((id) => getFood(id)!);

/** Máy tính khẩu phần thật, dùng chung công thức với ứng dụng. */
export function PortionDemo() {
  const [food, setFood] = useState(CHOICES[0]);
  const [grams, setGrams] = useState(String(food.serving.grams));
  return (
    <div className="grid gap-5 rounded-3xl border bg-card p-5 shadow-card sm:p-7">
      <div role="group" aria-label="Chọn món để thử" className="grid grid-cols-4 gap-2 sm:gap-3">
        {CHOICES.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={f.id === food.id}
            onClick={() => { setFood(f); setGrams(String(f.serving.grams)); }}
            className={cn("cursor-pointer rounded-xl border p-1.5 text-center transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50", f.id === food.id ? "border-brand bg-brand-soft text-brand-ink" : "hover:border-brand")}
          >
            <FoodImage id={f.id} sizes="130px" className="aspect-square w-full rounded-lg" />
            <span className="mt-1.5 block truncate text-xs font-medium sm:text-sm">{f.name}</span>
          </button>
        ))}
      </div>
      <PortionPicker food={food} grams={grams} onChange={setGrams} id="demo-grams" />
      <NutritionFacts value={nutrientsFor(food, validGrams(grams) ?? 0)} />
    </div>
  );
}
