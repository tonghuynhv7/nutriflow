import { addDays } from "./dates";
import { getFood } from "./foods";
import type { DiaryEntry, MealId, UserData } from "./types";

/** Bộ sinh số giả ngẫu nhiên có hạt giống, để dữ liệu mẫu luôn giống nhau trong ngày. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const MENU: Record<MealId, string[][]> = {
  sang: [["pho-bo"], ["banh-mi", "ca-phe-sua-da"], ["xoi"], ["yen-mach", "chuoi"], ["bun-bo-hue"], ["banh-cuon"]],
  trua: [["com-tam"], ["bun-cha"], ["com-ga"], ["mi-quang", "goi-cuon"], ["com-trang", "thit-kho", "rau-muong"]],
  toi: [["com-trang", "ca-kho-to", "canh-chua"], ["com-trang", "uc-ga", "bong-cai"], ["bo-kho", "com-trang"], ["ca-hoi", "khoai-lang", "rau-muong"]],
  phu: [["sua-chua"], ["tao"], ["chuoi", "sua-tuoi"], ["hanh-nhan"], ["che-ba-mau"], ["thanh-long"]],
};

export function sampleData(today: string): UserData {
  const next = rng(20261223);
  const entries: DiaryEntry[] = [];
  const water: Record<string, number> = {};
  for (let i = 44; i >= 0; i--) {
    const date = addDays(today, -i);
    // Bỏ trống vài ngày để thống kê xử lý cả ngày không ghi.
    if (i > 7 && next() < 0.1) continue;
    const meals: MealId[] = i === 0 ? ["sang", "trua"] : ["sang", "trua", "toi", "phu"];
    for (const meal of meals) {
      if (meal === "phu" && next() < 0.25) continue;
      const set = MENU[meal][Math.floor(next() * MENU[meal].length)];
      for (const foodId of set) {
        const grams = getFood(foodId)!.serving.grams * [0.8, 1, 1, 1.2][Math.floor(next() * 4)];
        entries.push({ id: `mau-${entries.length}`, foodId, date, meal, grams: Math.round(grams) });
      }
    }
    water[date] = i === 0 ? 1000 : 1250 + Math.floor(next() * 5) * 250;
  }
  return {
    profile: { sex: "nam", age: 21, height: 170, weight: 63, activity: "nhe", goal: "giu", waterGoal: 2000, customKcal: null },
    entries,
    water,
    favorites: ["pho-bo", "goi-cuon", "com-tam"],
  };
}
