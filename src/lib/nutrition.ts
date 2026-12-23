import type { Activity, Food, Goal, Nutrients, Profile } from "./types";

export const EMPTY: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

/** Quy đổi dinh dưỡng của món theo số gram thực tế. */
export function nutrientsFor(food: Food, grams: number): Nutrients {
  const k = Math.max(0, grams) / 100;
  return {
    kcal: food.per100.kcal * k,
    protein: food.per100.protein * k,
    carbs: food.per100.carbs * k,
    fat: food.per100.fat * k,
  };
}

export function sumNutrients(items: Nutrients[]): Nutrients {
  return items.reduce(
    (a, b) => ({
      kcal: a.kcal + b.kcal,
      protein: a.protein + b.protein,
      carbs: a.carbs + b.carbs,
      fat: a.fat + b.fat,
    }),
    EMPTY,
  );
}

export const ACTIVITY: Record<Activity, { label: string; hint: string; factor: number }> = {
  it: { label: "Ít vận động", hint: "Ngồi học hoặc làm việc cả ngày", factor: 1.2 },
  nhe: { label: "Vận động nhẹ", hint: "Tập 1-3 buổi mỗi tuần", factor: 1.375 },
  vua: { label: "Vận động vừa", hint: "Tập 3-5 buổi mỗi tuần", factor: 1.55 },
  nhieu: { label: "Vận động nhiều", hint: "Tập 6-7 buổi mỗi tuần", factor: 1.725 },
};

export const GOALS: Record<Goal, { label: string; hint: string; factor: number }> = {
  giam: { label: "Giảm cân", hint: "Giảm 15% năng lượng", factor: 0.85 },
  giu: { label: "Giữ cân", hint: "Bằng mức tiêu hao", factor: 1 },
  tang: { label: "Tăng cân", hint: "Tăng 10% năng lượng", factor: 1.1 },
};

type Body = Pick<Profile, "sex" | "age" | "height" | "weight">;

/** Chuyển hóa cơ bản theo công thức Mifflin-St Jeor (người trưởng thành). */
export function bmr({ sex, age, height, weight }: Body): number {
  return 10 * weight + 6.25 * height - 5 * age + (sex === "nam" ? 5 : -161);
}

export function tdee(p: Body & Pick<Profile, "activity">): number {
  return bmr(p) * ACTIVITY[p.activity].factor;
}

/** Mức sàn để mục tiêu giảm cân không xuống quá thấp. */
export const MIN_KCAL = { nam: 1500, nu: 1200 } as const;

export function autoKcal(p: Profile): number {
  const raw = tdee(p) * GOALS[p.goal].factor;
  return Math.round(Math.max(raw, MIN_KCAL[p.sex]) / 10) * 10;
}

/** Mục tiêu ngày: 20% năng lượng từ đạm, 50% tinh bột, 30% chất béo. */
export function dailyTargets(p: Profile): Nutrients {
  const kcal = p.customKcal ?? autoKcal(p);
  return {
    kcal,
    protein: Math.round((kcal * 0.2) / 4),
    carbs: Math.round((kcal * 0.5) / 4),
    fat: Math.round((kcal * 0.3) / 9),
  };
}

export function bmi(p: Pick<Profile, "height" | "weight">): number {
  return p.weight / (p.height / 100) ** 2;
}

/** Phân loại BMI theo ngưỡng dành cho người châu Á. */
export function bmiLabel(value: number): string {
  if (value < 18.5) return "Thiếu cân";
  if (value < 23) return "Bình thường";
  if (value < 25) return "Thừa cân";
  return "Béo phì";
}

export function percent(value: number, target: number): number {
  return target > 0 ? Math.round((value / target) * 100) : 0;
}
