"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fmt1 } from "@/lib/format";
import type { Food } from "@/lib/types";

export const MAX_GRAMS = 3000;
export const validGrams = (text: string) => {
  const n = Number(text);
  return Number.isFinite(n) && n >= 1 && n <= MAX_GRAMS ? n : null;
};

/** Chỉnh theo khẩu phần hoặc gram, hai cách luôn khớp nhau. */
export function PortionPicker({ food, grams, onChange, id }: { food: Food; grams: string; onChange: (g: string) => void; id: string }) {
  const value = validGrams(grams);
  const servings = (value ?? 0) / food.serving.grams;
  const step = (delta: number) => {
    const next = Math.max(0.5, Math.round((servings + delta) * 2) / 2);
    onChange(String(Math.min(MAX_GRAMS, Math.round(next * food.serving.grams))));
  };
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <p className="mb-2 text-sm leading-5 font-medium">Số khẩu phần</p>
        <div className="flex h-11 items-center justify-between rounded-lg border border-input bg-card px-0.5">
          <Button variant="ghost" size="icon" aria-label="Giảm nửa khẩu phần" onClick={() => step(-0.5)} disabled={servings <= 0.5}>
            <Minus />
          </Button>
          <output className="font-semibold tabular-nums">{fmt1(servings)}</output>
          <Button variant="ghost" size="icon" aria-label="Tăng nửa khẩu phần" onClick={() => step(0.5)} disabled={(value ?? 0) >= MAX_GRAMS}>
            <Plus />
          </Button>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {food.serving.label} = {food.serving.grams} g
        </p>
      </div>
      <div>
        <Label htmlFor={id} className="mb-2 leading-5">Khối lượng (g)</Label>
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX_GRAMS}
          value={grams}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={value === null}
          aria-describedby={`${id}-hint`}
        />
        <p id={`${id}-hint`} className={value === null ? "mt-1.5 text-xs text-destructive" : "mt-1.5 text-xs text-muted-foreground"}>
          {value === null ? `Nhập từ 1 đến ${fmt1(MAX_GRAMS)} g` : "Nhập số gram thực tế nếu bạn có cân"}
        </p>
      </div>
    </div>
  );
}
